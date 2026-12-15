"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/*
 * Los datos de prueba públicos de Transbank, a mano para copiarlos.
 *
 * Webpay funciona en el ambiente de integración: estos datos no mueven dinero
 * real y Transbank los publica en su documentación. Están acá para no tener
 * que buscarlos al hacer una compra de prueba.
 */

const DATOS = [
  { etiqueta: "Tarjeta VISA", ver: "4051 8856 0044 6623", copiar: "4051885600446623" },
  { etiqueta: "Vencimiento", ver: "12/30", copiar: "12/30" },
  { etiqueta: "CVV", ver: "123", copiar: "123" },
  { etiqueta: "RUT", ver: "11.111.111-1", copiar: "11.111.111-1" },
  { etiqueta: "Clave", ver: "123", copiar: "123" },
];

/** Copia con la API moderna y, si el navegador la niega, con el método antiguo. */
async function alPortapapeles(valor: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(valor);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = valor;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function DatosDePruebaWebpay() {
  const [copiado, setCopiado] = useState<string | null>(null);

  async function copiar(etiqueta: string, valor: string) {
    if (!(await alPortapapeles(valor))) {
      return;
    }
    setCopiado(etiqueta);
    setTimeout(() => setCopiado((actual) => (actual === etiqueta ? null : actual)), 1500);
  }

  return (
    <div className="mt-4 rounded-lg border border-niebla bg-hueso p-3.5">
      <p className="text-[12.5px] font-semibold text-marino">Datos de prueba de Transbank</p>
      <p className="mt-0.5 text-[12px] leading-[1.5] text-pizarra">
        Para una compra de prueba. El RUT y la clave se piden en el banco simulado; al final, elige «Aceptar».
      </p>
      <ul className="mt-2.5 grid gap-1.5">
        {DATOS.map(({ etiqueta, ver, copiar: valor }) => {
          const listo = copiado === etiqueta;
          return (
            <li key={etiqueta} className="flex items-center justify-between gap-3 text-[13px]">
              <span className="min-w-0 text-pizarra">{etiqueta}</span>
              <span className="flex flex-none items-center gap-2">
                <span className="font-semibold whitespace-nowrap text-marino tabular-nums">{ver}</span>
                <button
                  type="button"
                  onClick={() => copiar(etiqueta, valor)}
                  aria-label={`Copiar ${etiqueta}`}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-niebla bg-white px-2 text-[12px] font-semibold text-marino transition-colors hover:bg-hueso motion-reduce:transition-none"
                >
                  {listo ? <Check aria-hidden className="size-3.5 text-jade" /> : <Copy aria-hidden className="size-3.5" />}
                  <span aria-live="polite">{listo ? "Copiado" : "Copiar"}</span>
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
