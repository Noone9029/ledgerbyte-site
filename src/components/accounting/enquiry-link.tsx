"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function EnquiryLink({ children, className, pageLinks }: {
  children: ReactNode;
  className: string;
  pageLinks: Record<string, string>;
}) {
  const path = usePathname();
  const href = path === "/contact" ? "#enquiry-heading" : pageLinks[path] ?? "/contact";
  return <Link href={href} className={className}>{children}</Link>;
}
