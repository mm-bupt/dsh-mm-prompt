/**
 * Compatibility entry: the implementation lives in `host.js`, which is what the
 * package's `.` export names. This file lets a Harness process that resolved the
 * package before an on-disk change still load the current implementation.
 */
export * from './host.js'
