/**
 * The credential-record shapes the credentials seam hands this plugin.
 *
 * `ctx.credentials` hands a plugin opaque grant payloads, so each route module
 * owns the reader and writer of its own payload. These types are the shared
 * record vocabulary every route's access resolver speaks; the seam is consumed
 * structurally (the sibling keys-manager does the same): the published package
 * declares the seam as a peer, and the plugin only calls the two record methods
 * below.
 *
 * @module dsh-llm-omp-transports/transport/credentials
 */

/** One stored grant record; the payload is written and read only by this plugin. */
export interface StoredGrantRecord {
  readonly kind: 'grant'
  readonly payload: unknown
}

/** Any stored credential record, as the seam hands it back. */
export type StoredCredentialRecord =
  | StoredGrantRecord
  | { readonly kind: 'api-key'; readonly key?: string; readonly env?: Readonly<Record<string, string>> }

/** The record half of `ctx.credentials` this plugin calls. */
export interface CredentialRecordsLike {
  readRecord(key: string): Promise<StoredCredentialRecord | undefined>
  modifyRecord(
    key: string,
    mutate: (current: StoredCredentialRecord | undefined) => Promise<StoredCredentialRecord | undefined>,
  ): Promise<StoredCredentialRecord | undefined>
}
