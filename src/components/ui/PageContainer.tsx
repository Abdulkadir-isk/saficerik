import type { HTMLAttributes, ReactNode } from "react";

type ContainerTag = "div" | "section" | "header" | "footer" | "article";

export interface PageContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ContainerTag;
  children: ReactNode;
}

/**
 * Tüm sayfa gövdeleri, Header, ProfileBar ve Footer için tek hizalama kabı.
 * Logo, sayfa H1 başlığı ve içerik sol kenarı 1440px dahil her genişlikte aynı x çizgisinde kalır.
 */
export default function PageContainer({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: PageContainerProps) {
  return (
    <Tag
      className={`mx-auto w-full max-w-[1280px] px-4 sm:px-6${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
