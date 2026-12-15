/**
 * The **lean** substitute for omp's `providers/register-builtins`, used by the
 * Factory Droid and GitLab Duo proxy entries (plan D9, build substitution S2).
 *
 * `providers/factory-droid.ts` imports three wire streams from
 * `./register-builtins`, and that module star-imports all thirteen builtin
 * providers with top-level `createProviderStream(...)` calls — so esbuild cannot
 * drop any of them and the graph carried ten providers this route never calls.
 * This module re-exports the same three streams from the same real provider
 * modules, and keeps omp's watchdog wrapper **verbatim** (the region between the
 * markers below is a character-for-character copy of
 * `@oh-my-pi/pi-ai/src/providers/register-builtins.ts`, asserted by
 * `tests/build-factory-droid.test.ts`).
 *
 * It is not a shim: nothing is reimplemented or degraded. The wrapper's abort
 * tracking, idle/first-event watchdog and error folding are the pinned logic; the
 * streams are omp's own. The only thing dropped is the dispatch table for
 * providers this entry never reaches.
 *
 * The region covers the pin's watchdog and error helpers. 18.18.8 replaced the
 * synchronous wrapper that followed them with `createLazyProviderStream` (a
 * Bun.build constraint this esbuild bundle does not share), so the small adapter
 * below the end marker is ours while everything above it stays a verbatim copy.
 *
 * On an omp bump the region's source hash changes, the containment test fails,
 * and the fix is a mechanical re-copy — never an edit here.
 *
 * @module dsh-llm-omp-transports/omp-shim/register-builtins-lean
 */
import type { CompatOf } from '@oh-my-pi/pi-catalog/types'
import * as AIError from '@oh-my-pi/pi-ai/error'
import type { Api, AssistantMessage, AssistantMessageEvent, Context, Model, OptionsForApi } from '@oh-my-pi/pi-ai/types'
import { type AbortSourceTracker, createAbortSourceTracker } from '@oh-my-pi/pi-ai/utils/abort'
import { AssistantMessageEventStream as EventStreamImpl } from '@oh-my-pi/pi-ai/utils/event-stream'
import {
	getOpenAIStreamFirstEventTimeoutMs,
	getOpenAIStreamIdleTimeoutMs,
	getStreamFirstEventTimeoutMs,
	getStreamIdleTimeoutMs,
	iterateWithIdleTimeout,
} from '@oh-my-pi/pi-ai/utils/idle-iterator'
import * as AnthropicProvider from '@oh-my-pi/pi-ai/providers/anthropic'
import * as OpenAICompletionsProvider from '@oh-my-pi/pi-ai/providers/openai-completions'
import * as OpenAIResponsesProvider from '@oh-my-pi/pi-ai/providers/openai-responses'

/** Copied with the region below; the wrapper's own signature. */
type ProviderStream<TApi extends Api> = (
	model: Model<TApi>,
	context: Context,
	options: OptionsForApi<TApi>,
) => AsyncIterable<AssistantMessageEvent>

// --- BEGIN PINNED REGION (verbatim; do not edit by hand) ---------------------
const STREAM_IDLE_TIMEOUT_ERROR = "Provider stream stalled while waiting for the next event";
const STREAM_FIRST_EVENT_TIMEOUT_ERROR = "Provider stream timed out while waiting for the first event";

function hasFinalResult(
	source: AsyncIterable<AssistantMessageEvent>,
): source is AsyncIterable<AssistantMessageEvent> & { result(): Promise<AssistantMessage> } {
	return typeof (source as { result?: unknown }).result === "function";
}

/**
 * floor used when neither caller option nor env var pins a value. Generic env
 * vars (`PI_STREAM_FIRST_EVENT_TIMEOUT_MS`, `PI_STREAM_IDLE_TIMEOUT_MS`) still
 * take precedence unless a provider opts into OpenAI-family idle flooring for
 * local backends that users historically tuned with `PI_OPENAI_STREAM_IDLE_TIMEOUT_MS`.
 */
interface StreamLimits {
	defaultFirstEventTimeoutMs?: number;
	defaultIdleTimeoutMs?: number;
	/**
	 * The provider implementation already wraps its upstream transport with
	 * stream timeouts. Keep the shared watchdog from racing it with generic errors.
	 */
	providerHandlesStreamTimeouts?: boolean;
	/**
	 * Apply OpenAI-family idle timeout precedence in the shared wrapper. Used by
	 * local backends whose users historically tune slow prompt-processing gaps
	 * with `PI_OPENAI_STREAM_IDLE_TIMEOUT_MS`.
	 */
	openAIIdleEnvFloorsFirstEvent?: boolean;
}

/**
 * Gemini Interactions: a signature-only thought step can be the only event for
 * minutes, but a stream Google answered and then held open on keep-alive
 * comments alone (which are not events) has gone on for Google's whole 3600 s
 * deadline. Both watchdogs fail a stream silent for 5 minutes as a retryable
 * stall. Env and caller overrides still win.
 */
const GOOGLE_INTERACTIONS_STREAM_LIMITS: StreamLimits = {
	defaultFirstEventTimeoutMs: 300_000,
	defaultIdleTimeoutMs: 300_000,
};

const PROVIDER_HANDLED_STREAM_TIMEOUTS: StreamLimits = {
	providerHandlesStreamTimeouts: true,
};

const OPENAI_IDLE_FLOORED_STREAM_LIMITS: StreamLimits = {
	openAIIdleEnvFloorsFirstEvent: true,
};

function forwardStream<TApi extends Api>(
	target: EventStreamImpl,
	source: AsyncIterable<AssistantMessageEvent>,
	model: Model<TApi>,
	options: OptionsForApi<TApi>,
	abortTracker: AbortSourceTracker,
	limits?: StreamLimits,
): void {
	(async () => {
		// A caller-declared stall fails the request like an idle timeout: abort the
		// provider locally and stop awaiting it (the iterator races `requestSignal`).
		const stallSignal = options.stallSignal;
		const onStall = () => abortTracker.abortLocally(new AIError.StreamTimeoutError(STREAM_IDLE_TIMEOUT_ERROR));
		if (stallSignal?.aborted) onStall();
		else stallSignal?.addEventListener("abort", onStall, { once: true });
		try {
			const providerHandlesStreamTimeouts = limits?.providerHandlesStreamTimeouts === true;
			// Per-model catalog compat can widen the fallback watchdog for hosts
			// with no keepalive events (e.g. Bedrock reasoning models that go
			// quiet for minutes mid-thinking, issue #4758). Caller options and
			// env overrides still take precedence over the compat fallback. The
			// annotated local up-casts the generic CompatOf<TApi> by assignment,
			// so any compat shape redeclaring `streamIdleTimeoutMs` with another
			// type is a compile error here.
			const compat: CompatOf<Api> | undefined = model.compat;
			const compatIdleTimeoutMs =
				compat !== undefined && "streamIdleTimeoutMs" in compat ? compat.streamIdleTimeoutMs : undefined;
			const idleTimeoutFallbackMs = compatIdleTimeoutMs ?? limits?.defaultIdleTimeoutMs;
			const idleTimeoutMs = providerHandlesStreamTimeouts
				? undefined
				: (options.streamIdleTimeoutMs ??
					(limits?.openAIIdleEnvFloorsFirstEvent
						? getOpenAIStreamIdleTimeoutMs(idleTimeoutFallbackMs)
						: getStreamIdleTimeoutMs(idleTimeoutFallbackMs)));
			const firstItemTimeoutMs = providerHandlesStreamTimeouts
				? 0
				: (options.streamFirstEventTimeoutMs ??
					(limits?.openAIIdleEnvFloorsFirstEvent
						? getOpenAIStreamFirstEventTimeoutMs(idleTimeoutMs, limits.defaultFirstEventTimeoutMs)
						: getStreamFirstEventTimeoutMs(idleTimeoutMs, limits?.defaultFirstEventTimeoutMs)));
			// Providers with a server-driven local tool bridge (e.g. the Cursor
			// exec channel) mark their stream busy while a local tool runs; the
			// watchdog must not read that silence as a provider stall (#4593).
			const localWorkSource = source instanceof EventStreamImpl ? source : undefined;
			const watchedSource = iterateWithIdleTimeout(source, {
				idleTimeoutMs,
				firstItemTimeoutMs,
				errorMessage: STREAM_IDLE_TIMEOUT_ERROR,
				firstItemErrorMessage: STREAM_FIRST_EVENT_TIMEOUT_ERROR,
				onIdle: () => abortTracker.abortLocally(new AIError.StreamTimeoutError(STREAM_IDLE_TIMEOUT_ERROR)),
				onFirstItemTimeout: () =>
					abortTracker.abortLocally(new AIError.StreamTimeoutError(STREAM_FIRST_EVENT_TIMEOUT_ERROR)),
				abortSignal: abortTracker.requestSignal,
				// The synthetic `start` event is yielded immediately by every provider before
				// the upstream model has emitted any tokens. Treating it as the first "real"
				// item would flip the watchdog from `firstItemTimeoutMs` to the much shorter
				// `idleTimeoutMs` while we're still legitimately waiting on the model's
				// first response (slow first-token from reasoning models, cold proxies, etc.).
				isProgressItem: event => (event as AssistantMessageEvent).type !== "start",
				localWork: localWorkSource,
			});

			for await (const event of watchedSource) {
				target.push(event);
			}
			if (hasFinalResult(source)) {
				target.end(await source.result());
			} else {
				target.end();
			}
		} catch (error) {
			const stopReason = abortTracker.wasCallerAbort() ? "aborted" : "error";
			const message = createProviderStreamError(model, error, stopReason);
			target.push({ type: "error", reason: stopReason, error: message });
			target.end(message);
		} finally {
			stallSignal?.removeEventListener("abort", onStall);
		}
	})();
}

function createProviderStreamError<TApi extends Api>(
	model: Model<TApi>,
	error: unknown,
	stopReason: Extract<AssistantMessage["stopReason"], "aborted" | "error"> = "error",
): AssistantMessage {
	return {
		role: "assistant",
		content: [],
		api: model.api,
		provider: model.provider,
		model: model.id,
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason,
		errorId: stopReason === "error" ? AIError.classify(error, model.api) || undefined : undefined,
		errorMessage:
			stopReason === "aborted" ? "Request was aborted" : error instanceof Error ? error.message : String(error),
		timestamp: Date.now(),
	};
}
// --- END PINNED REGION ------------------------------------------------------

// ---------------------------------------------------------------------------
// Provider stream wrapper
// ---------------------------------------------------------------------------

/**
 * Our adapter, not the pin's: 18.18.8 replaced the sync wrapper with
 * `createLazyProviderStream`, which loads the provider module on first call
 * because `Bun.build` bundles only literal `import` specifiers. This artifact is
 * an esbuild bundle whose three provider modules are already inlined and
 * evaluated, so lazy loading would buy nothing and would defer a provider's
 * module scope past the first call for no reason. The watchdog, abort tracking
 * and error folding above are the pin's, unchanged.
 */
function createProviderStream<TApi extends Api>(
	stream: ProviderStream<TApi>,
	limits?: StreamLimits,
): (model: Model<TApi>, context: Context, options: OptionsForApi<TApi>) => EventStreamImpl {
	return (model, context, options) => {
		const outer = new EventStreamImpl();
		const streamOptions: OptionsForApi<TApi> = options ?? {};

		try {
			const abortTracker = createAbortSourceTracker(streamOptions.signal);
			const providerOptions: OptionsForApi<TApi> = { ...streamOptions, signal: abortTracker.requestSignal };
			const inner = stream(model, context, providerOptions);
			forwardStream(outer, inner, model, streamOptions, abortTracker, limits);
		} catch (error) {
			const message = createProviderStreamError(model, error);
			outer.push({ type: "error", reason: "error", error: message });
			outer.end(message);
		}

		return outer;
	};
}

/**
 * The three streams `providers/factory-droid` consumes — the same exports, in the
 * same order, built by the copied wrapper over the same real provider functions.
 */
export const streamAnthropic = createProviderStream<'anthropic-messages'>(
	(model, context, options) => AnthropicProvider.streamAnthropic(model, context, options),
	PROVIDER_HANDLED_STREAM_TIMEOUTS,
)

export const streamOpenAICompletions = createProviderStream<'openai-completions'>(
	(model, context, options) => OpenAICompletionsProvider.streamOpenAICompletions(model, context, options),
	PROVIDER_HANDLED_STREAM_TIMEOUTS,
)

export const streamOpenAIResponses = createProviderStream<'openai-responses'>(
	(model, context, options) => OpenAIResponsesProvider.streamOpenAIResponses(model, context, options),
	PROVIDER_HANDLED_STREAM_TIMEOUTS,
)
