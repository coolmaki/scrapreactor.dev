import type { JSX } from "@solidjs/web";

export default function SectionHeader(props: { text?: string; children?: JSX.Element }) {
  return <div class="section-header">{props.children ?? props.text}</div>;
}
