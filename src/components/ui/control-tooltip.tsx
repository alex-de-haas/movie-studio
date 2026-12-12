import type { ReactElement } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

export function ControlTooltip({ text, children }: { text: string; children: ReactElement }) {
  return <Tooltip delayDuration={300}><TooltipTrigger asChild>{children}</TooltipTrigger><TooltipContent side="bottom">{text}</TooltipContent></Tooltip>;
}
