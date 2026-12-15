"use client";

import React from "react";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useConsent } from "@/context/ConsentContext";
import { formatEur } from "@/lib/utils";

export function MobileStickyCartBar() {
  const { order, openCart, isOpen } = useCart();
  const { showBanner } = useConsent();

  if (order.totalQuantity === 0 || isOpen || showBanner) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE3E6] bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(5,28,43,0.14)] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4E6472]">
            Carrello ({order.totalQuantity}) &bull; Sped. inclusa
          </p>
          <p className="font-display text-xl font-extrabold tabular-nums text-[#082839]">
            {formatEur(order.grandTotalEur)}
          </p>
        </div>

        <button
          type="button"
          onClick={openCart}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#FFDB27] px-5 text-xs font-extrabold uppercase tracking-wider text-[#051C2B] shadow-sm transition-colors hover:bg-[#F3C93D]"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          <span>Vai al Carrello</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
