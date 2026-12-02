package br.com.alura.pomodoro.api.session;

/** Resultado da consulta de totais de um período: quantas sessões e quantos segundos de foco. */
public record SessionTotals(long sessions, long seconds) {
}
