"use client";
import { useCallback, useEffect, useRef, ReactNode } from "react";
import {
  CenterMorphModal,
  CenterMorphModalContent,
} from "./motion/center-morph-modal";
export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  const change = useCallback((next: boolean) => {
    if (!next) close.current();
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const shell = document.querySelector<HTMLElement>(".app-shell");
    const wasInert = shell?.inert ?? false;
    if (shell) shell.inert = true;
    return () => {
      if (shell) shell.inert = wasInert;
      previous?.focus();
    };
  }, [open]);
  return (
    <CenterMorphModal open={open} onOpenChange={change}>
      <CenterMorphModalContent ariaLabel={title} closeButtonLabel="닫기">
        <div className="modal-body p-6">
          <h2 className="mb-6 pr-8">{title}</h2>
          {children}
        </div>
      </CenterMorphModalContent>
    </CenterMorphModal>
  );
}
