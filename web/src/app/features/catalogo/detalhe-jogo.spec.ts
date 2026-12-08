import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { JogoDetalhe } from '../../core/servicos/catalogo.service';
import { DetalheJogo } from './detalhe-jogo';

const DETALHE: JogoDetalhe = {
  id: 7,
  titulo: 'Aurora Tactics',
  descricao: 'Resumo do jogo.',
  descricaoCompleta: 'Sinopse completa do jogo.',
  thumbnail: 'https://cdn.example/7.jpg',
  desenvolvedor: 'Estúdio Aurora',
  publicadora: 'Publicadora Aurora',
  dataLancamento: '2024-01-01',
  screenshots: [
    'https://cdn.example/7-1.jpg',
    'https://cdn.example/7-2.jpg',
  ],
  requisitosMinimos: {
    os: 'Windows 10',
    processador: 'Intel Core i5',
    memoria: '8 GB',
    placaVideo: 'GTX 1060',
    armazenamento: '20 GB',
  },
  urlFonte: 'https://www.freetogame.com/aurora-tactics',
  generos: ['Strategy'],
  plataformas: ['PC (Windows)'],
  tags: ['action', 'turn-based'],
};

describe('DetalheJogo', () => {
  let fixture: ComponentFixture<DetalheJogo>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalheJogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '7' }) } },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalheJogo);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botao(texto: string): HTMLButtonElement {
    const encontrado = Array.from(elemento().querySelectorAll('button')).find(
      (candidato) => candidato.textContent?.trim() === texto,
    );

    if (!encontrado) {
      throw new Error(`Botão "${texto}" não encontrado.`);
    }

    return encontrado;
  }

  async function carregar(
    detalhe: JogoDetalhe = DETALHE,
    idsFavoritos: number[] = [],
  ): Promise<void> {
    fixture.detectChanges();

    http.expectOne('/api/favoritos/ids').flush({ ids: idsFavoritos });
    http.expectOne('/api/catalogo/7').flush(detalhe);

    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('exibe dados completos, galeria navegável e links externos', async () => {
    await carregar();

    const texto = elemento().textContent ?? '';
    const mainImage = elemento().querySelector<HTMLImageElement>('figure img');
    const miniaturas = Array.from(
      elemento().querySelectorAll<HTMLButtonElement>('figcaption button'),
    );

    expect(texto).toContain('Aurora Tactics');
    expect(texto).toContain('Sinopse completa do jogo.');
    expect(texto).toContain('01/01/2024');
    expect(texto).toContain('Publicadora Aurora');
    expect(texto).toContain('Estúdio Aurora');
    expect(texto).toContain('Strategy');
    expect(texto).toContain('PC (Windows)');
    expect(texto).toContain('action');
    expect(texto).toContain('Requisitos mínimos');
    expect(texto).toContain('Windows 10');
    expect(texto).toContain('Intel Core i5');
    expect(texto).toContain('8 GB');
    expect(texto).toContain('GTX 1060');
    expect(texto).toContain('20 GB');
    expect(texto).toContain('Dados fornecidos por');

    expect(mainImage?.getAttribute('src')).toBe('https://cdn.example/7.jpg');
    expect(mainImage?.getAttribute('alt')).toBe('Capa de Aurora Tactics');
    expect(miniaturas).toHaveLength(3);
    expect(miniaturas[1].getAttribute('aria-label')).toBe(
      'Imagem 2 de Aurora Tactics',
    );
    expect(miniaturas[2].getAttribute('aria-label')).toBe(
      'Imagem 3 de Aurora Tactics',
    );

    miniaturas[1].click();
    fixture.detectChanges();

    expect(mainImage?.getAttribute('src')).toBe('https://cdn.example/7-1.jpg');
    expect(mainImage?.getAttribute('alt')).toBe('Imagem 2 de Aurora Tactics');

    const fonte = Array.from(elemento().querySelectorAll<HTMLAnchorElement>('a')).find(
      (link) => link.textContent?.trim() === 'Ver na FreeToGame',
    );
    const trailer = Array.from(
      elemento().querySelectorAll<HTMLAnchorElement>('a'),
    ).find((link) => link.textContent?.trim() === 'Buscar trailer no YouTube');

    expect(fonte?.getAttribute('href')).toBe(
      'https://www.freetogame.com/aurora-tactics',
    );
    expect(fonte?.getAttribute('target')).toBe('_blank');
    expect(fonte?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(trailer?.getAttribute('href')).toBe(
      'https://www.youtube.com/results?search_query=Aurora%20Tactics%20Est%C3%BAdio%20Aurora',
    );
    expect(trailer?.getAttribute('target')).toBe('_blank');
    expect(trailer?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(trailer?.getAttribute('aria-label')).toBe(
      'Buscar o trailer de Aurora Tactics no YouTube em nova aba',
    );
  });

  it('omite seções vazias e usa o resumo quando não há sinopse completa', async () => {
    await carregar({
      ...DETALHE,
      descricaoCompleta: null,
      publicadora: null,
      dataLancamento: null,
      screenshots: [],
      requisitosMinimos: null,
    });

    const texto = elemento().textContent ?? '';

    expect(texto).toContain('Resumo do jogo.');
    expect(texto).not.toContain('Sinopse completa do jogo.');
    expect(texto).not.toContain('Requisitos mínimos');
    expect(texto).not.toContain('Publicadora');
    expect(texto).not.toContain('Lançamento');
    expect(elemento().querySelectorAll('figcaption button')).toHaveLength(0);
    expect(elemento().querySelector('figure img')?.getAttribute('src')).toBe(
      'https://cdn.example/7.jpg',
    );
  });

  it('mostra o estado de carregando antes da resposta', async () => {
    fixture.detectChanges();

    expect(elemento().textContent).toContain('Carregando os detalhes do jogo');

    http.expectOne('/api/favoritos/ids').flush({ ids: [] });
    http.expectOne('/api/catalogo/7').flush(DETALHE);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento().textContent).not.toContain('Carregando os detalhes do jogo');
  });

  it('exibe jogo não encontrado com ação para voltar ao catálogo', async () => {
    fixture.detectChanges();

    http.expectOne('/api/favoritos/ids').flush({ ids: [] });
    http
      .expectOne('/api/catalogo/7')
      .flush(
        { title: 'Não encontrado', detail: 'Jogo não encontrado.', status: 404 },
        { status: 404, statusText: 'Not Found' },
      );

    await fixture.whenStable();
    fixture.detectChanges();

    const voltar = Array.from(
      elemento().querySelectorAll<HTMLAnchorElement>('a'),
    ).find((link) => link.textContent?.trim() === 'Voltar ao catálogo');

    expect(elemento().textContent).toContain('Jogo não encontrado.');
    expect(voltar?.getAttribute('href')).toBe('/catalogo');
  });

  it('exibe erro da API e permite tentar novamente', async () => {
    fixture.detectChanges();

    http.expectOne('/api/favoritos/ids').flush({ ids: [] });
    http
      .expectOne('/api/catalogo/7')
      .flush(
        {
          title: 'Falha',
          detail: 'Não foi possível carregar os detalhes.',
          status: 500,
        },
        { status: 500, statusText: 'Server Error' },
      );

    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento().textContent).toContain(
      'Não foi possível carregar os detalhes.',
    );

    botao('Tentar novamente').click();
    fixture.detectChanges();

    http.expectOne('/api/catalogo/7').flush(DETALHE);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento().textContent).toContain('Aurora Tactics');
  });

  it('alterna o favorito e reflete o estado acessível no botão', async () => {
    await carregar();

    const favoritar = elemento().querySelector<HTMLButtonElement>(
      '[aria-label="Favoritar Aurora Tactics"]',
    );

    expect(favoritar).not.toBeNull();
    expect(favoritar!.getAttribute('aria-pressed')).toBe('false');
    expect(favoritar!.textContent).toContain('Favoritar');

    favoritar!.click();
    fixture.detectChanges();

    http.expectOne('/api/favoritos/7').flush(null);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(favoritar!.getAttribute('aria-pressed')).toBe('true');
    expect(favoritar!.textContent).toContain('Favoritado');
  });
});
