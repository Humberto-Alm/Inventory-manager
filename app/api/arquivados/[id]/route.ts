import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongoose";
import { Arquivado } from "@/lib/models/Arquivado";
import { Historico } from "@/lib/models/Historico";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Formato de ID inválido." },
        { status: 400 }
      );
    }

    const itemArquivado = await Arquivado.findById(id);

    if (!itemArquivado) {
      return NextResponse.json(
        { error: "Item arquivado não encontrado." },
        { status: 404 }
      );
    }

    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!session || role !== "admin") {
      return NextResponse.json(
        { error: "Acesso não autorizado. Apenas administradores podem excluir produtos permanentemente." },
        { status: 403 }
      );
    }

    const usuario =
      (session?.user as any)?.name ??
      (session?.user as any)?.email ??
      "Sistema";

    // Remove do banco de dados
    await Arquivado.findByIdAndDelete(id);

    // Registra a exclusão permanente no histórico
    await Historico.create({
      acao: "Exclusão Permanente",
      codigo: itemArquivado.codigo,
      placa: itemArquivado.placa,
      descricao: itemArquivado.descricao,
      valor: itemArquivado.valor,
      detalhes: `Item excluído permanentemente.`,
      usuario: usuario,
    });

    return NextResponse.json({ message: "Item excluído permanentemente com sucesso." });
  } catch (err: any) {
    console.error("DELETE /api/arquivados/[id]:", err);
    return NextResponse.json(
      { error: err.message || "Falha ao excluir item permanentemente." },
      { status: 500 }
    );
  }
}