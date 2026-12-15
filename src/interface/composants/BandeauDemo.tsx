import { libelles } from '../../config/libelles';

/** Bandeau toujours visible en phase 1 (CLAUDE.md, § 3). */
export function BandeauDemo() {
  return (
    <div className="bandeau-demo" role="note">
      <strong>{libelles.bandeauDemo}</strong>
      <span aria-hidden="true"> · </span>
      <span>{libelles.bandeauEtalonnage}</span>
    </div>
  );
}
