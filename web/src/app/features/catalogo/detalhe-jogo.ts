import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { URL_FREETOGAME } from '../../core/configuracao/atribuicao';
import {
  CatalogoService,
  JogoDetalhe,
} from '../../core/servicos/catalogo.service';
import { FavoritosService } from '../../core/servicos/favoritos.service';
import { mensagemDeErro } from '../../core/servicos/mensagem-erro';

interface CampoRequisito {
  rotulo: string;
  valor: string;
}

/**
 * Página de detalhes do jogo em `/catalogo/:id`: sinopse, galeria de imagens,
 * ficha da fonte, requisitos mínimos, links externos e ação de favoritar.
 * Reúne os estados de carregando, não encontrado e erro com nova tentativa —
 * RF-20 e CA-24.
 */
@Component({
  selector: 'app-detalhe-jogo',
  imports: [RouterLink],
  templateUrl: './detalhe-jogo.html',
})
export class DetalheJogo implements OnInit {
  private readonly rota = inject(ActivatedRoute);
  private readonly catalogoService = inject(CatalogoService);

  protected readonly favoritos = inject(FavoritosService);
  protected readonly urlFreetogame = URL_FREETOGAME;

  protected readonly jogo = signal<JogoDetalhe | null>(null);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly naoEncontrado = signal(false);
  protected readonly erroFavorito = signal<string | null>(null);
  protected readonly imagemSelecionada = signal(0);
  private readonly id = signal<number | null>(null);

  protected readonly galeria = computed(() => {
    const jogo = this.jogo();

    if (!jogo) {
      return [];
    }

    return [...new Set([jogo.thumbnail, ...jogo.screenshots])].filter(
      (imagem) => imagem.trim().length > 0,
    );
  });

  protected readonly imagemAtual = computed(
    () => this.galeria()[this.imagemSelecionada()] ?? null,
  );

  protected readonly dataLancamento = computed(() => {
    const data = this.jogo()?.dataLancamento;

    if (!data) {
      return null;
    }

    const [ano, mes, dia] = data.split('-');

    return ano && mes && dia ? `${dia}/${mes}/${ano}` : data;
  });

  protected readonly requisitos = computed<CampoRequisito[]>(() => {
    const requisitos = this.jogo()?.requisitosMinimos;

    if (!requisitos) {
      return [];
    }

    return (
      [
        ['Sistema operacional', requisitos.os],
        ['Processador', requisitos.processador],
        ['Memória', requisitos.memoria],
        ['Placa de vídeo', requisitos.placaVideo],
        ['Armazenamento', requisitos.armazenamento],
      ] as const
    )
      .filter(([, valor]) => !!valor && valor.trim().length > 0)
      .map(([rotulo, valor]) => ({ rotulo, valor: valor!.trim() }));
  });

  protected readonly trailer = computed(() => {
    const jogo = this.jogo();
    const termo = jogo
      ? `${jogo.titulo} ${jogo.desenvolvedor}`.trim()
      : '';

    return (
      'https://www.youtube.com/results?search_query=' +
      encodeURIComponent(termo)
    );
  });

  ngOnInit(): void {
    const id = Number(this.rota.snapshot.paramMap.get('id'));

    this.id.set(Number.isInteger(id) && id > 0 ? id : null);
    this.favoritos.carregar().subscribe({ error: () => undefined });
    this.carregar();
  }

  protected carregar(): void {
    const id = this.id();

    if (id === null) {
      this.jogo.set(null);
      this.naoEncontrado.set(true);
      this.carregando.set(false);
      return;
    }

    this.carregando.set(true);
    this.erro.set(null);
    this.naoEncontrado.set(false);

    this.catalogoService.obterDetalhe(id).subscribe({
      next: (jogo) => {
        this.jogo.set(jogo);
        this.imagemSelecionada.set(0);
        this.carregando.set(false);
      },
      error: (falha) => {
        this.jogo.set(null);
        this.naoEncontrado.set(falha.status === 404);
        this.erro.set(
          falha.status === 404 ? null : mensagemDeErro(falha),
        );
        this.carregando.set(false);
      },
    });
  }

  protected selecionarImagem(indice: number): void {
    this.imagemSelecionada.set(indice);
  }

  protected altImagem(indice: number): string {
    const titulo = this.jogo()?.titulo ?? '';

    return indice === 0
      ? `Capa de ${titulo}`
      : `Imagem ${indice + 1} de ${titulo}`;
  }

  protected alternarFavorito(): void {
    const jogo = this.jogo();

    if (!jogo) {
      return;
    }

    this.erroFavorito.set(null);

    this.favoritos.alternar(jogo.id).subscribe({
      error: (falha) => this.erroFavorito.set(mensagemDeErro(falha)),
    });
  }
}
