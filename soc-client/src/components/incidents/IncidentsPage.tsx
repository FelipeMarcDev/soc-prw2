"use client";

import React from "react";
import Link from "next/link";
import { IncidentCard } from "./IncidentCard";
import { AcaoDialog } from "@/components/ui/acao-dialog";
import { ReclassificarDialog } from "@/components/ui/reclassificar-dialog";
import { incidentsApi } from "@/lib/api/incidents";
import { usersApi } from "@/lib/api/users";
import { loadUsuarioId, setUsuarioId } from "@/lib/session";
import { ACAO_POR_STATUS, AcaoIncidente, IncidentSummary, Severidade, Usuario } from "@/lib/config";

export default function IncidentsPage() {
  // A fila consome o Read Model de resumo (Query ListIncidentsSummary).
  // Após cada Command (ação/reclassificar), relê a fila pela Query.
  const [incidents, setIncidents] = React.useState<IncidentSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<{
    incident: IncidentSummary;
    acao: AcaoIncidente;
  } | null>(null);
  const [reclassificando, setReclassificando] = React.useState<IncidentSummary | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [usuarios, setUsuarios] = React.useState<Usuario[]>([]);
  const [usuarioId, setUsuarioIdState] = React.useState<string>("");

  const fetchIncidents = React.useCallback(async () => {
    try {
      setIncidents(await incidentsApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar incidentes.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  React.useEffect(() => {
    usersApi
      .list()
      .then((lista) => {
        setUsuarios(lista);
        const salvo = loadUsuarioId();
        const escolhido = lista.find((u) => u.id === salvo) ?? lista[0];
        if (escolhido) {
          setUsuarioId(escolhido.id);
          setUsuarioIdState(escolhido.id);
        }
      })
      .catch(() => setError("Erro ao carregar usuários."));
  }, []);

  function handleUsuarioChange(id: string) {
    setUsuarioId(id);
    setUsuarioIdState(id);
    setError(null);
  }

  async function handleConfirm(justificativa: string) {
    if (!pending) return;
    setSubmitting(true);
    try {
      await incidentsApi.executarAcao(pending.incident.id, pending.acao, justificativa);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao executar a ação.");
    } finally {
      setPending(null);
      setSubmitting(false);
      await fetchIncidents();
    }
  }

  async function handleReclassificar(severidade: Severidade, justificativa: string) {
    if (!reclassificando) return;
    setSubmitting(true);
    try {
      await incidentsApi.reclassificar(reclassificando.id, severidade, justificativa);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao reclassificar.");
    } finally {
      setReclassificando(null);
      setSubmitting(false);
      await fetchIncidents();
    }
  }

  const rotulo = pending ? ACAO_POR_STATUS[pending.incident.status]?.label ?? "" : "";

  return (
    <main className="container max-w-4xl mx-auto py-12 px-4 space-y-8">
      <section className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">SOC · Gestão de Incidentes de Segurança</h1>
        <p className="text-slate-500">
          Alerta → Qualificação da Ameaça → Contenção Temporária → Erradicação → Pós-Morte
        </p>
      </section>

      <section className="max-w-2xl mx-auto flex items-center justify-end gap-2 text-sm">
        <label htmlFor="usuario" className="text-slate-500">
          Atuando como:
        </label>
        <select
          id="usuario"
          value={usuarioId}
          onChange={(e) => handleUsuarioChange(e.target.value)}
          className="h-9 rounded-md border border-slate-300 bg-white px-2"
        >
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nome}
            </option>
          ))}
        </select>
      </section>

      <section className="space-y-4 max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Fila de Incidentes</h2>
          <Link
            href="/incidents/new"
            className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 font-medium text-white hover:bg-slate-700"
          >
            Novo incidente
          </Link>
        </div>

        {error && (
          <p className="text-sm text-red-600 border border-red-200 bg-red-50 rounded-lg p-3">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-slate-500 text-center py-6 border border-dashed rounded-lg">
            Carregando...
          </p>
        ) : incidents.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6 border border-dashed rounded-lg">
            Nenhum incidente registrado no momento
          </p>
        ) : (
          incidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onAction={(incident, acao) => setPending({ incident, acao })}
              onReclassify={setReclassificando}
            />
          ))
        )}
      </section>

      <AcaoDialog
        open={!!pending}
        title={`${rotulo} incidente`}
        description={`"${pending?.incident.title ?? ""}" — informe a justificativa. Ela será registrada.`}
        confirmLabel={rotulo}
        loading={submitting}
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />

      <ReclassificarDialog
        open={!!reclassificando}
        titulo={reclassificando?.title ?? ""}
        atual={reclassificando?.severidade ?? "MEDIA"}
        loading={submitting}
        onConfirm={handleReclassificar}
        onCancel={() => setReclassificando(null)}
      />
    </main>
  );
}
