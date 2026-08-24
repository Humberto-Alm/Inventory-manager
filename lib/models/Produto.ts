// lib/models/Produto.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProduto extends Document {
  placa: number;
  codigo: number;
  descricao: string;
  notaFiscal: number;
  estado: "Não Informado" | "Excelente" | "Ruim" | "Novo";
  valor: number;
  localizacao: string;
  obs?: string | null;
  status_comparacao?: string | null;
}

const SALAS = [
  ...Array.from({ length: 39 }, (_, i) => `Sala ${i + 1}`),
  "Coworking", "Não Informado", "Sala de Reunião (G)", "Sala de Reunião (P)", "NTI", "Servidor"
];

const ProdutoSchema: Schema = new Schema(
  {
    placa:             { type: Number, required: true },
    codigo:            { type: Number, required: true },
    descricao:         { type: String, required: true },
    notaFiscal:        { type: Number, default: null },
    estado:            { type: String, default: "Não Informado", enum: ["Não Informado", "Novo", "Excelente", "Ruim"] },
    valor:             { type: Number, default: null },
    localizacao:       { type: String, default: "Não Informado", enum: SALAS },
    obs:               { type: String, default: null },
  },
  { timestamps: true }
);


export const Produto: Model<IProduto> =
  mongoose.models.Produto || mongoose.model<IProduto>("Produto", ProdutoSchema);

export default Produto;