"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import * as Checkbox from "@radix-ui/react-checkbox";
import {
  Check,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  useCatalogFilter,
  type CategoryNavKey,
} from "@/context/CatalogFilterContext";
import { cn } from "@/lib/utils";

const NAV_CATEGORIES: {
  key: CategoryNavKey;
  label: string;
  activeColor: string;
  indicatorColor: string;
}[] = [
  {
    key: "estivi",
    label: "Estivi",
    activeColor: "text-[#B45309]",
    indicatorColor: "bg-[#D97706]",
  },
  {
    key: "invernali",
    label: "Invernali",
    activeColor: "text-[#0874BC]",
    indicatorColor: "bg-[#0874BC]",
  },
  {
    key: "4-stagioni",
    label: "4 Stagioni",
    activeColor: "text-[#1F8A6F]",
    indicatorColor: "bg-[#1F8A6F]",
  },
  {
    key: "auto",
    label: "Autovetture",
    activeColor: "text-[#082839]",
    indicatorColor: "bg-[#0874BC]",
  },
  {
    key: "suv-furgo",
    label: "SUV, 4×4 & Furgoni",
    activeColor: "text-[#082839]",
    indicatorColor: "bg-[#0874BC]",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { order, openCart } = useCart();
  const { filters, setCategoryNav, setFilter, resetFilters } = useCatalogFilter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<"login" | "register">("login");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPrivacy, setAccountPrivacy] = useState(false);
  const [accountFeedback, setAccountFeedback] = useState<string | null>(null);

  const handleCategoryClick = (key: CategoryNavKey) => {
    if (filters.category === key) {
      setCategoryNav("tutti");
    } else {
      setCategoryNav(key);
    }
    setMobileMenuOpen(false);

    if (pathname !== "/") {
      router.push("/#catalogo");
    } else {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSectionLink = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push(`/#${sectionId}`);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileSearchOpen(false);
    if (pathname !== "/") {
      router.push("/#catalogo");
    } else {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountEmail.includes("@")) {
      setAccountFeedback("Inserisci un indirizzo email valido.");
      return;
    }
    if (accountTab === "register" && !accountPrivacy) {
      setAccountFeedback(
        "Devi accettare la Privacy Policy e le Condizioni di Vendita per creare un account."
      );
      return;
    }
    setAccountFeedback(
      accountTab === "login"
        ? "Link di accesso sicuro inviato alla tua email."
        : "Registrazione completata! Controlla la tua casella email per attivare l'account STORE 101."
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DCE3E6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[78px] sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Signature Skewed STORE 101 Wordmark */}
        <div className="flex items-center gap-2.5">
          <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Apri menu navigazione"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#082839] transition-colors hover:bg-[#F3F5F4] lg:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#051C2B]/65 backdrop-blur-sm lg:hidden" />
              <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[85vw] max-w-xs flex-col bg-white p-5 shadow-2xl focus:outline-none lg:hidden">
                <div className="flex items-center justify-between border-b border-[#DCE3E6] pb-4">
                  <Dialog.Title className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-block h-7 w-1.5 -skew-x-[14deg] bg-[#0874BC]"
                    />
                    <span className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-[#082839]">
                      STORE<span className="ml-0.5 text-[#0874BC]">101</span>
                    </span>
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Chiudi menu"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#4E6472] hover:bg-[#F3F5F4]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </Dialog.Close>
                </div>

                <nav className="mt-4 flex flex-col gap-1" aria-label="Menu mobile">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick("tutti")}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-left text-sm font-semibold transition-colors",
                      filters.category === "tutti"
                        ? "bg-[#082839] text-white"
                        : "text-[#122E3E] hover:bg-[#F3F5F4]"
                    )}
                  >
                    <span>Tutto il Catalogo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSectionLink("delmax")}
                    className="flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-left text-sm font-bold text-[#082839] transition-colors hover:bg-[#FFDB27]/25"
                  >
                    <span>Gamma DELMAX</span>
                    <span className="rounded bg-[#FFDB27] px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#051C2B]">
                      Focus
                    </span>
                  </button>

                  {NAV_CATEGORIES.map((cat) => {
                    const active = filters.category === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => handleCategoryClick(cat.key)}
                        className={cn(
                          "flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-left text-sm font-semibold transition-colors",
                          active
                            ? "bg-[#F3F5F4] text-[#082839]"
                            : "text-[#4E6472] hover:bg-[#F3F5F4] hover:text-[#082839]"
                        )}
                      >
                        <span className={active ? cat.activeColor : undefined}>
                          {cat.label}
                        </span>
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            cat.indicatorColor,
                            active ? "opacity-100" : "opacity-40"
                          )}
                        />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handleSectionLink("condizioni-consegna")}
                    className="flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-left text-sm font-semibold text-[#4E6472] hover:bg-[#F3F5F4] hover:text-[#082839]"
                  >
                    <span>Consegna &amp; Ritiro Roma</span>
                  </button>
                </nav>

                <div className="mt-auto space-y-2 border-t border-[#DCE3E6] pt-4 text-xs text-[#4E6472]">
                  <a
                    href="https://wa.me/393522172933"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F3F5F4] px-3 font-semibold text-[#082839]"
                  >
                    <Phone className="h-4 w-4 text-[#1F8A6F]" />
                    <span>WhatsApp: +39 352 217 2933</span>
                  </a>
                  <Link
                    href="/termini-e-condizioni"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-2 font-medium hover:bg-[#F3F5F4] hover:text-[#082839]"
                  >
                    Condizioni di Vendita, Consegna &amp; Recesso
                  </Link>
                  <Link
                    href="/privacy-policy"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-2 font-medium hover:bg-[#F3F5F4] hover:text-[#082839]"
                  >
                    Privacy &amp; Cookie Policy
                  </Link>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          {/* Signature Skewed Bar Wordmark (Coherent with Store 105 & PneumaticiStore) */}
          <Link
            href="/"
            onClick={() => resetFilters()}
            className="group flex min-h-[44px] items-center gap-2.5"
            aria-label="STORE 101 Home"
          >
            <span
              aria-hidden="true"
              className="inline-block h-8 w-1.5 -skew-x-[14deg] bg-[#0874BC] transition-colors group-hover:bg-[#FFDB27]"
            />
            <div className="flex flex-col">
              <span className="font-display text-[26px] font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-[#082839] sm:text-[30px]">
                STORE<span className="ml-0.5 text-[#0874BC]">101</span>
              </span>
              <span className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.24em] text-[#4E6472] sm:block">
                Pneumatici Online
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Categories + DELMAX */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Categorie principali"
        >
          <button
            type="button"
            onClick={() => handleSectionLink("delmax")}
            className="relative mr-1 flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#082839] px-3 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#0874BC]"
          >
            <span className="h-1.5 w-1.5 bg-[#FFDB27]" aria-hidden="true" />
            <span>DELMAX</span>
          </button>

          {NAV_CATEGORIES.map((cat) => {
            const active = filters.category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleCategoryClick(cat.key)}
                className={cn(
                  "relative flex min-h-[44px] items-center px-2.5 text-sm font-semibold transition-colors xl:px-3",
                  active
                    ? cat.activeColor
                    : "text-[#4E6472] hover:text-[#082839]"
                )}
              >
                {cat.label}
                <span
                  className={cn(
                    "absolute inset-x-2.5 bottom-0 h-[2px] transition-opacity",
                    cat.indicatorColor,
                    active ? "opacity-100" : "opacity-0"
                  )}
                />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleSectionLink("condizioni-consegna")}
            className="relative flex min-h-[44px] items-center px-2.5 text-sm font-semibold text-[#4E6472] transition-colors hover:text-[#082839] xl:px-3"
          >
            Consegna &amp; Ritiro
          </button>
        </nav>

        {/* Right: Instant Numeric Search + Account + Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden md:block"
            role="search"
          >
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E6472]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              placeholder="Misura (es. 2055516) o marca"
              aria-label="Cerca pneumatico per misura o marca"
              className="min-h-[42px] w-48 rounded-lg border border-[#DCE3E6] bg-[#F3F5F4] pl-9 pr-3 text-xs font-medium text-[#122E3E] placeholder:text-[#4E6472]/75 transition-colors focus:border-[#0874BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20 xl:w-60 xl:text-sm"
            />
          </form>

          {/* Mobile search toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Apri ricerca pneumatici"
            aria-expanded={mobileSearchOpen}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#082839] transition-colors hover:bg-[#F3F5F4] md:hidden"
          >
            {mobileSearchOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </button>

          {/* Account Modal */}
          <Dialog.Root
            open={accountOpen}
            onOpenChange={(open) => {
              setAccountOpen(open);
              if (!open) setAccountFeedback(null);
            }}
          >
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Area Clienti"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#082839] transition-colors hover:bg-[#F3F5F4]"
              >
                <User className="h-5 w-5" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#051C2B]/65 backdrop-blur-sm" />
              <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#DCE3E6] bg-white p-6 shadow-2xl focus:outline-none">
                <div className="flex items-center justify-between border-b border-[#DCE3E6] pb-4">
                  <Dialog.Title className="font-display text-xl font-bold uppercase tracking-tight text-[#082839]">
                    Area Clienti &amp; Stato Ordini
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Chiudi finestra account"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#4E6472] hover:bg-[#F3F5F4]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </Dialog.Close>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#4E6472]">
                  Accedi con la tua email per consultare lo storico acquisti,
                  seguire il codice di tracciamento corriere o gestire un
                  appuntamento di ritiro a Roma.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-[#F3F5F4] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountTab("login");
                      setAccountFeedback(null);
                    }}
                    className={cn(
                      "min-h-[42px] rounded-md text-sm font-semibold transition-colors",
                      accountTab === "login"
                        ? "bg-white text-[#082839] shadow-sm"
                        : "text-[#4E6472] hover:text-[#082839]"
                    )}
                  >
                    Accedi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountTab("register");
                      setAccountFeedback(null);
                    }}
                    className={cn(
                      "min-h-[42px] rounded-md text-sm font-semibold transition-colors",
                      accountTab === "register"
                        ? "bg-white text-[#082839] shadow-sm"
                        : "text-[#4E6472] hover:text-[#082839]"
                    )}
                  >
                    Registrati
                  </button>
                </div>

                <form onSubmit={handleAccountSubmit} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="account-email"
                      className="block text-xs font-semibold uppercase tracking-wide text-[#4E6472]"
                    >
                      Email
                    </label>
                    <input
                      id="account-email"
                      type="email"
                      required
                      value={accountEmail}
                      onChange={(e) => setAccountEmail(e.target.value)}
                      placeholder="nome@esempio.it"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#DCE3E6] px-3.5 text-sm text-[#122E3E] focus:border-[#0874BC] focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20"
                    />
                  </div>

                  {accountTab === "register" ? (
                    <div className="flex items-start gap-3">
                      <Checkbox.Root
                        id="account-privacy"
                        checked={accountPrivacy}
                        onCheckedChange={(checked) =>
                          setAccountPrivacy(checked === true)
                        }
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#94A3B8] bg-white data-[state=checked]:border-[#0874BC] data-[state=checked]:bg-[#0874BC]"
                      >
                        <Checkbox.Indicator>
                          <Check className="h-3.5 w-3.5 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="account-privacy"
                        className="text-xs leading-relaxed text-[#4E6472]"
                      >
                        Accetto la{" "}
                        <Link
                          href="/privacy-policy"
                          onClick={() => setAccountOpen(false)}
                          className="font-semibold text-[#0874BC] underline"
                        >
                          Privacy Policy
                        </Link>{" "}
                        e le{" "}
                        <Link
                          href="/termini-e-condizioni"
                          onClick={() => setAccountOpen(false)}
                          className="font-semibold text-[#0874BC] underline"
                        >
                          Condizioni di Vendita
                        </Link>
                        .
                      </label>
                    </div>
                  ) : null}

                  {accountFeedback ? (
                    <p className="rounded-lg bg-[#0874BC]/10 p-3 text-xs font-medium text-[#082839]">
                      {accountFeedback}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    className="min-h-[44px] w-full rounded-lg bg-[#082839] px-4 text-sm font-bold text-white transition-colors hover:bg-[#0874BC]"
                  >
                    {accountTab === "login"
                      ? "Invia link di accesso"
                      : "Crea Account STORE 101"}
                  </button>
                </form>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          {/* Cart Button (#082839 Navy + #FFDB27 Signal Yellow Badge) */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Apri carrello (${order.totalQuantity} articoli)`}
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg bg-[#082839] px-3.5 text-white transition-colors hover:bg-[#0874BC]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden text-sm font-semibold sm:inline">
              Carrello
            </span>
            {order.totalQuantity > 0 ? (
              <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#FFDB27] px-1.5 font-mono text-xs font-extrabold tabular-nums text-[#051C2B] shadow-sm">
                {order.totalQuantity}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Mobile Instant Search */}
      {mobileSearchOpen ? (
        <div className="border-t border-[#DCE3E6] bg-[#F3F5F4] px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E6472]"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              placeholder="Cerca misura (es. 2055516) o marca..."
              aria-label="Cerca pneumatico"
              className="min-h-[44px] w-full rounded-lg border border-[#DCE3E6] bg-white pl-10 pr-20 text-sm text-[#122E3E] focus:border-[#0874BC] focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#082839] px-3 py-1.5 text-xs font-bold text-white"
            >
              Cerca
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}
