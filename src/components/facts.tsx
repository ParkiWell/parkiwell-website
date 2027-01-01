import type { ReactNode, SVGProps } from "react";

export type Fact = {
  icon: (props: SVGProps<SVGSVGElement>) => ReactNode;
  /** The fact itself, in a few words. */
  name: string;
  /** One detail, short enough for a line on a wide screen. */
  text: string;
};

/** Facts to look up. Each has an icon, its message, and one detail below it. */
export function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <dl className="facts">
      {items.map(({ icon: Icon, name, text }) => (
        <div key={name}>
          <dt>
            <Icon />
            {name}
          </dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
