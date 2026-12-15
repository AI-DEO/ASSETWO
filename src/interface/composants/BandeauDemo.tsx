import { libelles } from '../../config/libelles';

/** Mention toujours visible en phase 1 (CLAUDE.md, § 3). */
export function BandeauDemo() {
  return (
    <div className="bandeau-demo" role="note">
      <span>{libelles.bandeauDemo}</span>
      <span aria-hidden="true"> · </span>
      <span>{libelles.bandeauEtalonnage}</span>
    </div>
  );
}
