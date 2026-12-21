import { DevpostIcon } from "@/components/icons/DevpostIcon";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { LinkedInIcon } from "@/components/icons/LinkedInIcon";
import { XIcon } from "@/components/icons/XIcon";
import type { Social } from "@/content/site";

const iconMap = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  x: XIcon,
  devpost: DevpostIcon,
} as const;

export function SocialIcon({ icon }: { icon: Social["icon"] }) {
  const Icon = iconMap[icon];
  return <Icon className="size-4" />;
}

export { AKMonogram } from "@/components/icons/AKMonogram";
export { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons/Arrows";
export { MenuIcon } from "@/components/icons/MenuIcon";
export { MoonIcon } from "@/components/icons/MoonIcon";
export { SunIcon } from "@/components/icons/SunIcon";
export {
  AboutIcon,
  ContactIcon,
  HomeIcon,
  PortfolioIcon,
  TraceDownIcon,
  WorkIcon,
  WritingIcon,
} from "@/components/icons/NavIcons";
