import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { supabase } from '../services/supabase'

// Ícones vetoriais consistentes, sem fontes externas ou dependências adicionais.
function Icone({ nome, tamanho = 19, className = '' }) {
  const base = { size: tamanho, strokeWidth: 1.9 }
  const caminhos = {
    entrada: <><path d="m7 7 10 10M17 7v10H7" /></>,
    saida: <><path d="m7 17 10-10M7 7h10v10" /></>,
    saldo: <><path d="M3 12h4l3-7 4 14 3-7h4" /></>,
    financeiro: <><circle cx="12" cy="12" r="9" /><path d="M15 8.5c-.8-.8-1.9-1.2-3.1-1.2-1.8 0-3 .9-3 2.2 0 3.3 6.3 1.2 6.3 4.5 0 1.3-1.2 2.2-3.2 2.2-1.1 0-2.4-.4-3.3-1.4M12 5v14" /></>,
    alerta: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 9v4M12 17h.01" /></>,
    impressora: <><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6zM18 12h.01" /></>,
    baixar: <><path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4" /></>,
    filtro: <><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" /></>,
    aplicar: <><path d="M13 2 5 13h6l-1 9 9-12h-6l1-8Z" /></>,
  }
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={base.strokeWidth} strokeLinecap="round"
      strokeLinejoin="round" className={className} aria-hidden="true">
      {caminhos[nome] || caminhos.filtro}
    </svg>
  )
}


const ESTILOS_GRAFICOS = `
  .efr-report {
    --efr-axis: #334155;
    --efr-axis-muted: #475569;
    --efr-grid: #dbe4f0;
    --efr-track: #eff3f9;
    --efr-hover: #edf4ff;
    --efr-tooltip-bg: #ffffff;
    --efr-tooltip-text: #172744;
    --efr-tooltip-border: #dce4f0;
    --efr-tooltip-shadow: 0 8px 24px rgba(15,23,42,.12);
    --efr-ring-bg: #e2e8f0;
  }
  .ef-dark .efr-report {
    --efr-axis: #dce7fa;
    --efr-axis-muted: #bdcde6;
    --efr-grid: #344761;
    --efr-track: #293b55;
    --efr-hover: #263b59;
    --efr-tooltip-bg: #233650;
    --efr-tooltip-text: #f5f8ff;
    --efr-tooltip-border: #415675;
    --efr-tooltip-shadow: 0 10px 26px rgba(0,0,0,.3);
    --efr-ring-bg: #354761;
  }
  .ef-dark .efr-report .efr-chart-frame { background: transparent !important; }
  .ef-dark .efr-report .efr-chart-label { color: var(--efr-axis) !important; }
  .ef-dark .efr-report .efr-chart-muted { color: var(--efr-axis-muted) !important; }
  .ef-dark .efr-report .efr-mobile-track { background: var(--efr-track) !important; }
  .ef-dark .efr-report .recharts-cartesian-axis-tick-value { fill: var(--efr-axis) !important; }
  .ef-dark .efr-report .recharts-cartesian-grid line { stroke: var(--efr-grid) !important; }
  .ef-dark .efr-report .recharts-label-list text { fill: var(--efr-axis) !important; }
  .ef-dark .efr-report .recharts-bar-background-rectangle { fill: var(--efr-track) !important; }
  .efr-preview-overlay{position:fixed;inset:0;z-index:20000;background:rgba(10,20,39,.72);padding:20px;display:flex;justify-content:center;align-items:center}
  .efr-preview-panel{display:flex;flex-direction:column;max-height:95dvh;height:min(850px,95dvh);width:min(1180px,100%);background:white;border-radius:17px;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.3);color:#172744}
  .efr-preview-header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid #e6ecf5;background:#fff}
  .efr-preview-header strong{font-size:17px}.efr-preview-header p{margin:4px 0 0;font-size:12px;color:#728199}
  .efr-preview-close{border:1px solid #d5dfed;width:36px;height:36px;border-radius:10px;font-size:26px;line-height:1;color:#475569}
  .efr-preview-layout{display:grid;grid-template-columns:245px minmax(0,1fr);flex:1;min-height:0}
  .efr-preview-aside{padding:26px 22px;border-right:1px solid #e6ecf5;overflow:auto;background:#fff}
  .efr-preview-eyebrow{color:#2f5ff0;letter-spacing:1px;font-size:10px;font-weight:800}
  .efr-preview-aside h3{font-size:17px;line-height:1.4;margin:15px 0 10px;font-weight:800;color:#172744}
  .efr-preview-aside p{color:#708099;font-size:12px;line-height:1.8;margin:8px 0 18px}
  .efr-preview-tag{display:inline-block;padding:8px 11px;background:#f1f4fa;color:#5d6f8c;border-radius:7px;font-size:11px;margin-bottom:14px}
  .efr-preview-print{display:block;width:100%;padding:13px 12px;background:#315cf5;color:white;border-radius:9px;font-size:12px;font-weight:800}
  .efr-preview-body{background:#eff2f8;padding:20px;overflow:hidden;min-width:0}.efr-preview-body iframe{width:100%;height:100%;border:0;background:white;border-radius:5px;box-shadow:0 5px 24px #1c2e501a}
  @media(max-width:760px){.efr-preview-overlay{padding:0}.efr-preview-panel{height:100dvh;max-height:100dvh;border-radius:0}.efr-preview-header{padding:12px 15px}.efr-preview-layout{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.efr-preview-aside{padding:11px 14px;display:flex;align-items:center;gap:11px;border-right:0;border-bottom:1px solid #e6ecf5}.efr-preview-aside h3,.efr-preview-aside>p,.efr-preview-eyebrow,.efr-preview-tag{display:none}.efr-preview-print{width:100%;max-width:none}.efr-preview-body{padding:8px}}
`

function GraficoRoscaCanais({ distribuicaoCanais, totalUnidadesCanais }) {
    const formatarQuantidade = (valor) => Number(valor || 0).toLocaleString('pt-BR')
    // O gráfico usa unidades movimentadas, não faturamento nem número de lançamentos.
    const raio = 76
    const circunferencia = 2 * Math.PI * raio

    return (
      <div className="flex flex-col items-center justify-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
        <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40" role="img" aria-label={`Distribuição de ${formatarQuantidade(totalUnidadesCanais)} unidades por canal de venda`}>
          <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
            <circle cx="100" cy="100" r={raio} fill="none" stroke="var(--efr-ring-bg)" strokeWidth="22" />
            {distribuicaoCanais.map((canal, indice) => {
              const comprimento = (canal.percentual / 100) * circunferencia
              const deslocamento = distribuicaoCanais.slice(0, indice).reduce(
                (total, anterior) => total + (anterior.percentual / 100) * circunferencia,
                0
              )
              return (
                <circle
                  key={canal.canal}
                  cx="100"
                  cy="100"
                  r={raio}
                  fill="none"
                  stroke={canal.cor}
                  strokeWidth="22"
                  strokeDasharray={`${comprimento} ${circunferencia - comprimento}`}
                  strokeDashoffset={-deslocamento}
                  transform="rotate(-90 100 100)"
                >
                  <title>{`${canal.canal}: ${formatarQuantidade(canal.total)} unidades (${canal.percentual.toFixed(1)}%)`}</title>
                </circle>
              )
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <strong className="efr-chart-label text-2xl font-extrabold tracking-tight text-slate-900">{formatarQuantidade(totalUnidadesCanais)}</strong>
            <span className="efr-chart-muted mt-1 text-xs font-medium text-slate-500">unidades</span>
          </div>
        </div>
        <div className="w-full min-w-0 max-w-xs space-y-3 px-2 sm:w-auto sm:flex-1 sm:px-0">
          {distribuicaoCanais.map((canal) => (
            <div key={canal.canal} className="flex items-center gap-3 text-sm">
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: canal.cor }} />
              <span className="efr-chart-label min-w-0 flex-1 truncate font-medium text-slate-700" title={canal.canal}>{canal.canal}</span>
              <strong className="efr-chart-label shrink-0 tabular-nums text-slate-900">{canal.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</strong>
            </div>
          ))}
        </div>
      </div>
    )
  }


function RelatoriosConteudo({ empresaAtiva }) {
  function obterDataLocal(data = new Date()) {
    const ano = data.getFullYear()
    const mes = String(data.getMonth() + 1).padStart(2, '0')
    const dia = String(data.getDate()).padStart(2, '0')

    return `${ano}-${mes}-${dia}`
  }

  function obterPrimeiroDiaDoMes() {
    const data = new Date()
    const ano = data.getFullYear()
    const mes = String(data.getMonth() + 1).padStart(2, '0')

    return `${ano}-${mes}-01`
  }

  const [dataInicial, setDataInicial] = useState(obterPrimeiroDiaDoMes())
  const [dataFinal, setDataFinal] = useState(obterDataLocal())
  const [buscaProduto, setBuscaProduto] = useState('')
  const [canalSelecionado, setCanalSelecionado] = useState('')
  const [tipoSelecionado, setTipoSelecionado] = useState('todos')
  const [relatorioDados, setRelatorioPorProduto] = useState([])
  const [vendasDados, setVendasDetalhadas] = useState([])
  const [totalDespesasPeriodo, setTotalDespesasPeriodo] = useState(null)
  const [erroDespesas, setErroDespesas] = useState('')
  const [outrasReceitas, setOutrasReceitas] = useState(null)
  const [erroOutrasReceitas, setErroOutrasReceitas] = useState('')
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false)
  const [visualizarRelatorio, setVisualizarRelatorio] = useState(false)
  const iframeRelatorio = useRef(null)
  const consultaAtual = useRef(0)
  const empresaId = empresaAtiva?.id
  const empresaEhDega = empresaAtiva?.nome?.trim().toLowerCase() === 'dega'
  // Canal principal reúne suas saídas e as dos seus canais secundários.
  // Os valores salvos nas movimentações não são alterados.
  const canaisVenda = empresaEhDega
    ? [
        { valor: 'dega_moto_parts', nome: 'Dega Moto Parts' },
        { valor: 'full_dega_moto_parts', nome: 'Full Dega Moto Parts', pai: 'dega_moto_parts' },
        { valor: 'emplajoi', nome: 'Emplajoi' },
        { valor: 'full_emplajoi', nome: 'Full Emplajoi', pai: 'emplajoi' },
        { valor: 'fecha_molde', nome: 'Fecha Molde' },
        { valor: 'full_fecha_molde', nome: 'Full da Fecha Molde', pai: 'fecha_molde' },
        { valor: 'shopee', nome: 'Shopee' },
        { valor: 'lojistas', nome: 'Lojistas' },
      ]
    : [
        { valor: 'mercado_livre', nome: 'Mercado Livre' },
        { valor: 'zeca', nome: 'Zeca' },
      ]

  const nomeCanalSelecionado = canalSelecionado === '__sem_canal__'
    ? 'Não informado'
    : canaisVenda.find((canal) => canal.valor === canalSelecionado)?.nome || 'Todos os canais'

  // As consultas antigas são invalidadas caso o usuário altere os filtros.
  const carregarRelatorio = useCallback(async () => {
    if (!empresaId) return
    const requisicao = ++consultaAtual.current
    const filhosCanalSelecionado = empresaEhDega
      ? ({
          dega_moto_parts: ['full_dega_moto_parts'],
          emplajoi: ['full_emplajoi'],
          fecha_molde: ['full_fecha_molde'],
        }[canalSelecionado] || [])
      : []
    if (!dataInicial || !dataFinal) return

    if (dataInicial > dataFinal) {
      setRelatorioPorProduto([])
      setVendasDetalhadas([])
      setTotalDespesasPeriodo(null)
      setErroDespesas('')
      setOutrasReceitas(null)
      setErroOutrasReceitas('')
      alert('A data inicial não pode ser maior que a data final.')
      return
    }

    setCarregandoRelatorio(true)
    setTotalDespesasPeriodo(null)
    setErroDespesas('')
    setOutrasReceitas(null)
    setErroOutrasReceitas('')

    const { data, error } = await supabase.rpc('relatorio_produtos_por_canal', {
      p_empresa_id: empresaId,
      p_data_inicial: dataInicial,
      p_data_final: dataFinal,
      p_busca: buscaProduto.trim(),
      p_canal_venda: canalSelecionado || null,
    })

    if (requisicao !== consultaAtual.current) return
    if (error) {
      console.error('Erro ao carregar relatório:', error)
      alert(error.message || 'Erro ao carregar relatório.')
      setCarregandoRelatorio(false)
      return
    }

    const relatorioFormatado = data.map((item) => ({
      produtoId: item.produto_id,
      produto: item.produto,
      categoria: item.categoria,
      entradas: Number(item.entradas),
      saidas: Number(item.saidas),
      estoqueAtual: item.estoque_atual,
      estoqueMinimo: item.estoque_minimo,
      valorUnitario: Number(item.valor_unitario || 0),
      valorTotalVendido: Number(item.valor_total_vendido || 0),
    }))

    // Paginação evita o limite padrão de 1000 registros por resposta do Supabase.
    // Apenas saídas originais e não estornadas, como na função SQL.
    const vendas = []
    let erroVendas = null
    const tamanhoPagina = 1000
    for (let inicio = 0; ; inicio += tamanhoPagina) {
      if (requisicao !== consultaAtual.current) return
      let consulta = supabase
        .from('movimentacoes')
        .select(`
          id,
          produto_id,
          quantidade,
          data_movimentacao,
          nome_lojista,
          canal_venda,
          valor_unitario,
          produtos!movimentacoes_produto_id_fkey (
            nome,
            valor_unitario
          )
        `)
        .eq('empresa_id', empresaId)
        .eq('tipo', 'saida')
        .gte('data_movimentacao', dataInicial)
        .lte('data_movimentacao', dataFinal)
        .eq('estornada', false)
        .is('movimentacao_original_id', null)
        .order('id', { ascending: true })
        .range(inicio, inicio + tamanhoPagina - 1)

      if (canalSelecionado && canalSelecionado !== '__sem_canal__') {
        consulta = filhosCanalSelecionado.length
          ? consulta.in('canal_venda', [canalSelecionado, ...filhosCanalSelecionado])
          : consulta.eq('canal_venda', canalSelecionado)
      }
      // No caso de "Não informado", a filtragem final também cobre strings vazias/espaços.
      const { data: pagina, error: erroPagina } = await consulta
      if (requisicao !== consultaAtual.current) return
      if (erroPagina) {
        erroVendas = erroPagina
        break
      }
      vendas.push(...(pagina || []))
      if (!pagina || pagina.length < tamanhoPagina) break
    }

    if (erroVendas) {
      console.error('Erro ao carregar vendas por canal:', erroVendas)
      alert(erroVendas.message || 'Erro ao carregar vendas por canal.')
      setRelatorioPorProduto([])
      setVendasDetalhadas([])
      setCarregandoRelatorio(false)
      return
    }

    const produtosPermitidos = new Set(
      relatorioFormatado.map((item) => item.produtoId)
    )

    const vendasFormatadas = vendas
      .filter((venda) =>
        produtosPermitidos.has(venda.produto_id) &&
        (canalSelecionado !== '__sem_canal__' || !String(venda.canal_venda || '').trim())
      )
      .map((venda) => ({
        produtoId: venda.produto_id,
        produto: venda.produtos?.nome || 'Produto não encontrado',
        quantidade: Number(venda.quantidade || 0),
        // Preço histórico real tem prioridade. NULL representa saída antiga sem preço registrado.
        precoRegistrado: venda.valor_unitario !== null && venda.valor_unitario !== undefined,
        valorUnitario: Number(venda.valor_unitario ?? venda.produtos?.valor_unitario ?? 0),
        valorTotal: Number(venda.quantidade || 0) *
          Number(venda.valor_unitario ?? venda.produtos?.valor_unitario ?? 0),
        canalVenda: venda.canal_venda || '',
        nomeLojista: venda.nome_lojista || '',
        data: venda.data_movimentacao,
      }))

    // As despesas seguem o mesmo intervalo de datas, mas não os filtros de produto/canal:
    // são despesas da empresa inteira. Nenhum valor é inventado em caso de falha.
    let despesasPeriodo = null
    let erroAoCarregarDespesas = ''
    if (!empresaEhDega) {
      try {
        const tamanhoPaginaDespesas = 1000
        let somaDespesas = 0
        for (let inicio = 0; ; inicio += tamanhoPaginaDespesas) {
          if (requisicao !== consultaAtual.current) return
          const { data: pagina, error: erroPagina } = await supabase
            .from('despesas')
            .select('id,valor')
            .eq('empresa_id', empresaId)
            .gte('data_despesa', dataInicial)
            .lte('data_despesa', dataFinal)
            .order('id', { ascending: true })
            .range(inicio, inicio + tamanhoPaginaDespesas - 1)
          if (requisicao !== consultaAtual.current) return
          if (erroPagina) throw erroPagina
          somaDespesas += (pagina || []).reduce((total, despesa) => total + Number(despesa.valor || 0), 0)
          if (!pagina || pagina.length < tamanhoPaginaDespesas) break
        }
        despesasPeriodo = somaDespesas
      } catch (erro) {
        console.error('Erro ao carregar despesas do relatório:', erro)
        erroAoCarregarDespesas = 'Não foi possível consultar as despesas. O saldo após despesas está indisponível.'
      }
    }

    // Outras receitas pertencem à empresa inteira no período selecionado.
    // Filtros de produto, tipo e canal não alteram o total de serviços.
    // Paginação evita perder receitas acima do limite de resposta do Supabase.
    let receitasPeriodo = null
    let erroAoCarregarReceitas = ''
    if (!empresaEhDega) {
      try {
        const receitas = []
        const paginaTamanho = 800
        for (let pos = 0; ; pos += paginaTamanho) {
          if (requisicao !== consultaAtual.current) return
          const { data: pagina, error: erroPagina } = await supabase
            .from('outras_receitas')
            .select('id,descricao,categoria,valor,data_recebimento')
            .eq('empresa_id', empresaId)
            .gte('data_recebimento', dataInicial)
            .lte('data_recebimento', dataFinal)
            .order('id', { ascending: true })
            .range(pos, pos + paginaTamanho - 1)
          if (requisicao !== consultaAtual.current) return
          if (erroPagina) throw erroPagina
          receitas.push(...(pagina || []))
          if (!pagina || pagina.length < paginaTamanho) break
        }
        receitasPeriodo = receitas
      } catch (erro) {
        console.error('Erro ao carregar outras receitas do relatório:', erro)
        erroAoCarregarReceitas = 'Não foi possível consultar Outras Receitas. O consolidado financeiro está indisponível.'
      }
    }

    if (requisicao !== consultaAtual.current) return
    setOutrasReceitas(receitasPeriodo)
    setErroOutrasReceitas(erroAoCarregarReceitas)
    setRelatorioPorProduto(relatorioFormatado)
    setVendasDetalhadas(vendasFormatadas)
    setTotalDespesasPeriodo(despesasPeriodo)
    setErroDespesas(erroAoCarregarDespesas)
    setCarregandoRelatorio(false)
  }, [empresaId, empresaEhDega, dataInicial, dataFinal, buscaProduto, canalSelecionado])

  useEffect(() => {
    // Pequeno debounce evita consultas repetidas durante a digitação dos filtros.
    const temporizador = setTimeout(() => {
      if (empresaId && dataInicial && dataFinal) void carregarRelatorio()
    }, 180)
    return () => {
      clearTimeout(temporizador)
      consultaAtual.current += 1
    }
  }, [empresaId, dataInicial, dataFinal, carregarRelatorio])

  function formatarDataBrasil(data) {
    if (!data) return '-'

    const [ano, mes, dia] = data.split('-')

    return `${dia}/${mes}/${ano}`
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  function gerarTextoPeriodo() {
    if (!dataInicial || !dataFinal) {
      return 'Selecione um período'
    }

    if (dataInicial === dataFinal) {
      return `Dia ${formatarDataBrasil(dataInicial)}`
    }

    return `${formatarDataBrasil(dataInicial)} a ${formatarDataBrasil(dataFinal)}`
  }

  // O filtro de tipo afeta a visualização, sem alterar a consulta nem os dados originais.
  const relatorioPorProduto = tipoSelecionado === 'entrada'
    ? relatorioDados.filter((item) => item.entradas > 0).map((item) => ({ ...item, saidas: 0, valorTotalVendido: 0 }))
    : tipoSelecionado === 'saida'
      ? relatorioDados.filter((item) => item.saidas > 0).map((item) => ({ ...item, entradas: 0 }))
      : relatorioDados
  const vendasDetalhadas = tipoSelecionado === 'entrada' ? [] : vendasDados

  const totalEntradas = relatorioPorProduto.reduce(
    (total, item) => total + item.entradas,
    0
  )

  const totalSaidas = relatorioPorProduto.reduce(
    (total, item) => total + item.saidas,
    0
  )

  // Valores são calculados a partir das saídas originais não estornadas.
  // As novas saídas possuem preço histórico real; antigas usam preço atual apenas como estimativa.
  const vendasComPreco = vendasDados.filter((venda) => venda.precoRegistrado)
  const vendasSemPreco = vendasDados.filter((venda) => !venda.precoRegistrado)
  const valorConfirmado = vendasComPreco.reduce((total, venda) => total + venda.valorTotal, 0)
  const valorEstimado = vendasSemPreco.reduce((total, venda) => total + venda.valorTotal, 0)
  const totalValorVendido = valorConfirmado + valorEstimado
  const temEstimativas = vendasSemPreco.length > 0
  const totalOutrasReceitas = outrasReceitas === null ? null
    : outrasReceitas.reduce((total, receita) => total + Number(receita.valor || 0), 0)
  const receitaTotal = totalOutrasReceitas === null ? null : totalValorVendido + totalOutrasReceitas
  const saldoAposDespesas = receitaTotal === null || totalDespesasPeriodo === null
    ? null : receitaTotal - totalDespesasPeriodo

  const valoresPorProduto = vendasDetalhadas.reduce((valores, venda) => {
    const anterior = valores[venda.produtoId] || { confirmado: 0, estimado: 0 }
    anterior[venda.precoRegistrado ? 'confirmado' : 'estimado'] += venda.valorTotal
    valores[venda.produtoId] = anterior
    return valores
  }, {})

  const produtosComEstoqueBaixo = relatorioPorProduto.filter(
    (item) => item.estoqueAtual < item.estoqueMinimo
  )

  const dadosGraficoMaisVendidos = relatorioPorProduto
    .filter((item) => item.saidas > 0)
    .sort((a, b) => b.saidas - a.saidas)
    .map((item) => ({
      produtoId: item.produtoId,
      nomeCompleto: item.produto,
      saidas: item.saidas,
    }))

  // Uma linha por produto, sem depender de nomes parecidos ou abreviados.
  const alturaGraficoVendas = Math.max(300, dadosGraficoMaisVendidos.length * 54 + 48)
  const nomesProdutosGrafico = new Map(
    dadosGraficoMaisVendidos.map((item) => [item.produtoId, item.nomeCompleto])
  )

  function formatarCanalVenda(canal) {
    if (!canal) return 'Não informado'

    const canalEncontrado = canaisVenda.find((item) => item.valor === canal)

    return canalEncontrado?.nome || canal
  }

  const rankingProdutosVendidos = relatorioPorProduto
    .filter((item) => item.saidas > 0)
    .map((item) => ({
      ...item,
      valorTotalVendido: (valoresPorProduto[item.produtoId]?.confirmado || 0) +
        (valoresPorProduto[item.produtoId]?.estimado || 0),
    }))
    .sort((a, b) => b.saidas - a.saidas)

  const rankingCanaisVenda = Object.values(
    vendasDetalhadas.reduce((ranking, venda) => {
      // No consolidado DEGA, cada saída pertence a exatamente um canal principal.
      const canalFilho = empresaEhDega ? canaisVenda.find(c => c.valor === venda.canalVenda) : null
      const chaveCanal = canalFilho?.pai || venda.canalVenda || 'nao_informado'
      const nomeCanal = formatarCanalVenda(chaveCanal)

      if (!ranking[chaveCanal]) {
        ranking[chaveCanal] = {
          canal: nomeCanal,
          total: 0,
          movimentacoes: 0,
          valorTotal: 0,
          valorConfirmado: 0,
          valorEstimado: 0,
          quantidadeSemPreco: 0,
          produtos: {},
        }
      }

      ranking[chaveCanal].total += venda.quantidade
      ranking[chaveCanal].movimentacoes += 1
      ranking[chaveCanal].valorTotal += venda.valorTotal
      ranking[chaveCanal][venda.precoRegistrado ? 'valorConfirmado' : 'valorEstimado'] += venda.valorTotal
      if (!venda.precoRegistrado) ranking[chaveCanal].quantidadeSemPreco += 1

      if (!ranking[chaveCanal].produtos[venda.produtoId]) {
        ranking[chaveCanal].produtos[venda.produtoId] = {
          produto: venda.produto,
          quantidade: 0,
          valorTotal: 0,
        }
      }

      ranking[chaveCanal].produtos[venda.produtoId].quantidade +=
        venda.quantidade
      ranking[chaveCanal].produtos[venda.produtoId].valorTotal +=
        venda.valorTotal

      return ranking
    }, {})
  )
    .map((canal) => ({
      ...canal,
      produtos: Object.values(canal.produtos).sort(
        (a, b) => b.quantidade - a.quantidade
      ),
    }))
    .sort((a, b) => b.total - a.total || a.canal.localeCompare(b.canal, 'pt-BR'))

  // Detalhamento por canal específico: não é somado novamente ao consolidado.
  const detalhesCanaisDega = empresaEhDega
    ? Object.values(vendasDetalhadas.reduce((grupos, venda) => {
        const chave = venda.canalVenda || 'nao_informado'
        if (!grupos[chave]) grupos[chave] = { chave, nome: formatarCanalVenda(venda.canalVenda), total: 0, movimentacoes: 0 }
        grupos[chave].total += venda.quantidade
        grupos[chave].movimentacoes += 1
        return grupos
      }, {})).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt-BR'))
    : []

  const formatarQuantidade = (valor) => Number(valor || 0).toLocaleString('pt-BR')
  const totalUnidadesCanais = rankingCanaisVenda.reduce((total, canal) => total + canal.total, 0)
  const totalMovimentacoesCanais = rankingCanaisVenda.reduce(
    (total, canal) => total + canal.movimentacoes, 0
  )
  const coresCanais = ['#385cf6', '#14b8a6', '#94a3b8', '#f59e0b', '#a855f7', '#f43f5e']
  const distribuicaoCanais = rankingCanaisVenda.map((canal, index) => ({
    ...canal,
    percentual: totalUnidadesCanais ? (canal.total / totalUnidadesCanais) * 100 : 0,
    cor: coresCanais[index % coresCanais.length],
  }))

  // Mesma lista usada no painel e no documento PDF. Respeita período e produto filtrados.
  const vendasLojistas = empresaEhDega
    ? vendasDetalhadas.filter((venda) => venda.canalVenda === 'lojistas')
      .sort((a, b) => String(b.data).localeCompare(String(a.data)))
    : []

  // O documento é HTML/CSS A4: a visualização e o PDF impresso usam o MESMO layout.
  // Os dados são os mesmos do painel, sem consultas adicionais ou dados de exemplo.
  function criarDocumentoRelatorio() {
    const escapar = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c])
    const numero = (valor) => formatarQuantidade(valor)
    const dinheiro = (valor) => formatarMoeda(valor)
    const metrica = (rotulo, valor, destaque = false, detalhe = '') => `
      <div class="metric ${destaque ? 'metric-primary' : ''}">
        <span>${escapar(rotulo)}</span><strong>${escapar(valor)}</strong>
        ${detalhe ? `<small>${escapar(detalhe)}</small>` : ''}
      </div>`
    const tituloPeriodo = dataInicial.slice(0, 7) === dataFinal.slice(0, 7)
      ? new Date(`${dataInicial.slice(0, 7)}-15T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      : 'período selecionado'
    const resumo = empresaEhDega
      ? [
          metrica('Entradas de produtos', numero(totalEntradas), true, 'Unidades'),
          metrica('Saídas de produtos', numero(totalSaidas), false, 'Unidades'),
          metrica('Movimentações de saída', numero(totalMovimentacoesCanais), false, 'Registros válidos'),
        ].join('')
      : [
          metrica('Vendas de produtos', dinheiro(totalValorVendido), true, temEstimativas ? 'Inclui estimativas' : 'Preços registrados'),
          metrica('Outras receitas', receitaTotal === null ? 'Indisponível' : dinheiro(totalOutrasReceitas), false, 'Serviços e terceirizações'),
          metrica('Receita total antes das despesas', receitaTotal === null ? 'Indisponível' : dinheiro(receitaTotal)),
          metrica('Despesas do período', totalDespesasPeriodo === null ? 'Indisponível' : dinheiro(totalDespesasPeriodo)),
          metrica('Saldo após despesas', saldoAposDespesas === null ? 'Indisponível' : dinheiro(saldoAposDespesas), true, 'Não representa lucro líquido'),
          metrica('Unidades vendidas', numero(totalSaidas), false, `${numero(totalMovimentacoesCanais)} movimentações`),
        ].join('')

    // Para SD, participação é pelo valor vendido; para DEGA, exclusivamente pelas unidades.
    const totalCanais = distribuicaoCanais.reduce(
      (acc, canal) => acc + (empresaEhDega ? canal.total : canal.valorTotal), 0)
    const canalLinhas = distribuicaoCanais.map((canal) => {
      const valor = empresaEhDega ? canal.total : canal.valorTotal
      const percentual = totalCanais > 0 ? (valor / totalCanais) * 100 : 0
      const percentualLabel = `${percentual.toFixed(1).replace('.', ',')}%`
      return `<div class="channel-item">
        <div class="channel-top"><span>${escapar(canal.canal)}</span><b>${escapar(percentualLabel)}</b></div>
        <div class="track"><div class="fill" style="width:${Math.min(percentual, 100).toFixed(2)}%"></div></div>
        <div class="channel-desc">${escapar(numero(canal.total))} unidades · ${escapar(numero(canal.movimentacoes))} movimentações${empresaEhDega ? '' : ` · ${escapar(dinheiro(canal.valorTotal))}`}</div>
      </div>`
    }).join('') || '<p class="muted">Sem saídas para os filtros selecionados.</p>'

    const canaisTabela = distribuicaoCanais.map((c) => `
      <tr><td>${escapar(c.canal)}</td><td class="right">${escapar(numero(c.movimentacoes))}</td>
      <td class="right">${escapar(numero(c.total))}</td>${empresaEhDega ? '' : `<td class="right strong">${escapar(dinheiro(c.valorTotal))}</td>`}</tr>`).join('')
    const colunasCanais = empresaEhDega ? 3 : 4
    const detalhamentoDega = empresaEhDega && detalhesCanaisDega.length ? `
      <div class="section sub-section">
        <h3>Detalhamento dos canais</h3>
        <p class="subtitle">Os canais Full estão incluídos no canal principal; não são somados duas vezes.</p>
        <table><thead><tr><th>Canal / modalidade</th><th class="right">Movimentações</th><th class="right">Unidades</th></tr></thead>
        <tbody>${detalhesCanaisDega.map(c => {
          const pai = canaisVenda.find(x => x.valor === c.chave)?.pai
          return `<tr><td>${pai ? '↳ ' : ''}${escapar(c.nome)}${pai ? `<br/><small>Principal: ${escapar(formatarCanalVenda(pai))}</small>` : ''}</td>
            <td class="right">${escapar(numero(c.movimentacoes))}</td><td class="right strong">${escapar(numero(c.total))}</td></tr>`
        }).join('')}</tbody></table>
      </div>` : ''

    const ranking = rankingProdutosVendidos.map((produto, indice) => `
      <tr><td class="tiny">${indice + 1}º</td><td>${escapar(produto.produto)}</td>
      <td class="right">${escapar(numero(produto.saidas))}</td>
      ${empresaEhDega ? '' : `<td class="right strong">${escapar(dinheiro(produto.valorTotalVendido))}</td>`}</tr>`).join('')

    const receitasTabela = !empresaEhDega ? `<div class="section">
      <h3>Outras receitas</h3>
      <p class="subtitle">Recebimentos de serviços e terceirizações no período. Não dependem do canal nem do filtro de produto.</p>
      <table><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th class="right">Valor</th></tr></thead>
        <tbody>${outrasReceitas?.map(r => `<tr><td class="nowrap">${escapar(formatarDataBrasil(r.data_recebimento))}</td>
          <td>${escapar(r.descricao)}</td><td>${escapar(r.categoria)}</td><td class="right strong">${escapar(dinheiro(r.valor))}</td></tr>`).join('') ||
          `<tr><td colspan="4" class="empty">${outrasReceitas === null ? 'Consulta indisponível' : 'Nenhum recebimento registrado'}</td></tr>`}</tbody>
        <tfoot><tr><td colspan="3">TOTAL DE OUTRAS RECEITAS</td><td class="right">${totalOutrasReceitas === null ? '—' : escapar(dinheiro(totalOutrasReceitas))}</td></tr></tfoot>
      </table></div>` : ''

    const financeiro = !empresaEhDega ? `<div class="section finance">
      <h3>Resumo financeiro</h3>
      <p class="subtitle">Consolidação referente ao intervalo escolhido.</p>
      <div class="finance-rows">
        <div><span>Vendas de produtos${canalSelecionado ? ' (canais selecionados)' : ''}</span><b>${escapar(dinheiro(totalValorVendido))}</b></div>
        <div><span>+ Outras receitas (empresa inteira)</span><b>${receitaTotal === null ? '—' : escapar(dinheiro(totalOutrasReceitas))}</b></div>
        <div class="finance-total"><span>= Receita total antes das despesas</span><b>${receitaTotal === null ? '—' : escapar(dinheiro(receitaTotal))}</b></div>
        <div><span>− Despesas (empresa inteira)</span><b>${totalDespesasPeriodo === null ? '—' : escapar(dinheiro(totalDespesasPeriodo))}</b></div>
        <div class="finance-total"><span>= Saldo após despesas</span><b>${saldoAposDespesas === null ? '—' : escapar(dinheiro(saldoAposDespesas))}</b></div>
      </div>
      <p class="footnote">Saldo operacional simplificado: não desconta custos de produção, tributos ou outros custos não registrados.</p>
      ${temEstimativas ? `<p class="warning">Atenção: ${escapar(numero(vendasSemPreco.length))} saídas sem preço histórico foram estimadas a partir do preço atual do produto (${escapar(dinheiro(valorEstimado))}). Vendas com preço registrado: ${escapar(dinheiro(valorConfirmado))}.</p>` : ''}
    </div>` : ''

    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>Relatório ${escapar(empresaAtiva?.nome || '')} · ${escapar(gerarTextoPeriodo())}</title>
      <style>
      :root{font-family:Arial,Helvetica,sans-serif;color:#182944;font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      *{box-sizing:border-box}body{margin:0;background:#eef2f8} .paper{width:min(100%,210mm);min-height:297mm;margin:0 auto;padding:17mm 15mm 16mm;background:#fff;box-shadow:0 12px 30px #0b24401c}
      .line{height:3px;background:#315cf5;margin-bottom:22px}.eyebrow{font-size:10px;color:#315cf5;letter-spacing:2px;font-weight:800;text-transform:uppercase}.brand{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
      h1{font-size:27px;margin:9px 0 8px;line-height:1.1;letter-spacing:-.5px}h3{font-size:16px;margin:0 0 5px;letter-spacing:-.2px}
      .muted,.subtitle{color:#667791;line-height:1.55}.subtitle{font-size:11px;margin:0 0 13px}.meta{margin-top:7px;display:flex;gap:7px;flex-wrap:wrap}.pill{border-radius:5px;background:#f1f5fb;padding:7px 9px;color:#435776;font-size:10px}
      .emission{font-size:10px;color:#8292a8;text-align:right;line-height:1.6}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:22px 0 25px}
      .metric{min-width:0;padding:15px 12px;border:1px solid #e1e8f3;border-radius:9px;break-inside:avoid}.metric-primary{background:#edf2ff;border-color:#d4dffc}
      .metric span{display:block;font-size:10px;color:#60718b}.metric strong{font-size:18px;display:block;line-height:1.3;margin-top:9px;word-break:break-word;letter-spacing:-.3px}.metric small{color:#71829c;font-size:9px;display:block;margin-top:7px}
      .section{margin:0 0 25px}.sub-section{margin-top:20px}.channel-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 23px;margin-top:14px}
      .channel-item{break-inside:avoid}.channel-top{display:flex;justify-content:space-between;gap:10px;font-size:11px;margin-bottom:7px}.channel-top b{white-space:nowrap}.track{height:6px;border-radius:9px;background:#e8edf7;overflow:hidden}.fill{height:100%;background:#315cf5;border-radius:9px}.channel-desc{margin-top:5px;color:#798aa0;font-size:9px}
      table{border-collapse:collapse;width:100%;font-size:10px;table-layout:auto}thead{background:#f1f4f9;color:#4c5f7b}th{font-size:9px;letter-spacing:.2px;text-align:left;padding:10px 8px}td{padding:10px 8px;border-bottom:1px solid #e7edf5;vertical-align:top;overflow-wrap:anywhere}tbody tr:nth-child(even){background:#fafcff}
      .right{text-align:right;white-space:nowrap}.strong{font-weight:700;color:#203655}.tiny{width:30px;color:#6c7e9b}.nowrap{white-space:nowrap}.empty{text-align:center;color:#8a9ab0;padding:17px}
      tfoot{background:#edf2ff;color:#214fbd;font-weight:800}tfoot td{border:0}.finance-rows{border:1px solid #e1e8f3;border-radius:9px;overflow:hidden}.finance-rows>div{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:11px 13px;border-bottom:1px solid #e8edf5}.finance-rows>div:last-child{border:0}.finance-rows .finance-total{background:#edf2ff;color:#164cc2;font-weight:800}.finance-rows b{white-space:nowrap}
      .footnote{font-size:9px;color:#71829a;line-height:1.5}.warning{font-size:10px;color:#925a0b;background:#fff7e8;border:1px solid #ffe2ae;border-radius:7px;padding:10px;line-height:1.5}.footer{margin-top:24px;padding-top:12px;border-top:1px solid #e1e8f3;display:flex;justify-content:space-between;gap:15px;color:#8292a8;font-size:9px}
      @page{size:A4 portrait;margin:0}
      @media print{html,body{margin:0!important;background:#fff!important}.paper{box-shadow:none!important;margin:0!important;width:210mm;min-height:0}.section,table tr,.metric,.channel-item{break-inside:avoid}thead{display:table-header-group}tfoot{display:table-footer-group}}
      @media(max-width:670px){.paper{width:100%;min-height:0;padding:23px 17px;box-shadow:none}.brand{display:block}.emission{text-align:left;margin-top:12px}h1{font-size:23px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.metric{padding:12px 9px}.metric strong{font-size:15px}.channel-grid{grid-template-columns:1fr}.section{overflow-x:auto}table{min-width:460px}.footer{flex-direction:column}}
      </style></head><body><main class="paper">
      <div class="line"></div><div class="brand"><div><div class="eyebrow">${escapar(empresaAtiva?.nome || 'Estoque Fácil')} · ${empresaEhDega ? 'controle de estoque' : 'desempenho comercial'}</div>
      <h1>Relatório do período</h1><div class="muted">Período de referência: ${escapar(gerarTextoPeriodo())}</div></div>
      <div class="emission">ESTOQUE FÁCIL<br/>Emitido em ${escapar(new Date().toLocaleString('pt-BR'))}</div></div>
      <div class="meta"><span class="pill">${escapar(tituloPeriodo)}</span><span class="pill">Canal: ${escapar(nomeCanalSelecionado)}</span>
      ${buscaProduto.trim() ? `<span class="pill">Produto: ${escapar(buscaProduto.trim())}</span>` : ''}
      <span class="pill">Tipo: ${escapar(tipoSelecionado === 'entrada' ? 'Entradas' : tipoSelecionado === 'saida' ? 'Saídas' : 'Entradas e saídas')}</span></div>
      <div class="metrics">${resumo}</div>
      <div class="section"><h3>Participação por canal</h3><p class="subtitle">${empresaEhDega ? 'Distribuição das unidades movimentadas por canal principal.' : 'Distribuição do valor das vendas por canal.'}</p><div class="channel-grid">${canalLinhas}</div></div>
      <div class="section"><h3>Consolidado por canal de venda</h3><p class="subtitle">${empresaEhDega ? 'Totais em unidades; os canais secundários estão incluídos no principal.' : 'Valores de vendas em reais (BRL).'}</p>
      <table><thead><tr><th>Canal de venda</th><th class="right">Movimentações</th><th class="right">Unidades</th>${empresaEhDega ? '' : '<th class="right">Vendas</th>'}</tr></thead>
      <tbody>${canaisTabela || `<tr><td colspan="${colunasCanais}" class="empty">Nenhuma venda neste período</td></tr>`}</tbody>
      <tfoot><tr><td>TOTAL DAS VENDAS</td><td class="right">${escapar(numero(totalMovimentacoesCanais))}</td><td class="right">${escapar(numero(totalUnidadesCanais))}</td>${empresaEhDega ? '' : `<td class="right">${escapar(dinheiro(totalValorVendido))}</td>`}</tr></tfoot></table></div>
      <div class="section"><h3>Produtos com saídas no período</h3><p class="subtitle">Ranking por quantidade · ${escapar(numero(rankingProdutosVendidos.length))} produto(s).</p>
      <table><thead><tr><th>Pos.</th><th>Produto</th><th class="right">Unidades</th>${empresaEhDega ? '' : '<th class="right">Vendas</th>'}</tr></thead>
      <tbody>${ranking || `<tr><td colspan="${colunasCanais}" class="empty">Nenhuma saída encontrada</td></tr>`}</tbody></table></div>
      ${empresaEhDega && (!canalSelecionado || canalSelecionado === 'lojistas') ? `<div class="section sub-section">
        <h3>Lojistas — detalhamento das vendas</h3>
        <p class="subtitle">Relação das saídas registradas para lojistas no período, por nome e produto. Somente quantidades, sem valores financeiros.</p>
        <table><thead><tr><th>Data</th><th>Nome</th><th>Item</th><th class="right">Quantidade</th></tr></thead>
        <tbody>${vendasLojistas.map(v => `<tr><td class="nowrap">${escapar(formatarDataBrasil(v.data))}</td><td>${escapar(v.nomeLojista || 'Não informado')}</td><td>${escapar(v.produto)}</td><td class="right strong">${escapar(numero(v.quantidade))}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Nenhuma saída para lojistas neste período</td></tr>'}</tbody>
        <tfoot><tr><td colspan="3">TOTAL DE LOJISTAS</td><td class="right">${escapar(numero(vendasLojistas.reduce((soma, v) => soma + v.quantidade, 0)))}</td></tr></tfoot></table>
      </div>` : ''}
      ${financeiro}${receitasTabela}
      <div class="footer"><span>${escapar(empresaAtiva?.nome || 'Empresa')} · Relatório gerado pelo Estoque Fácil</span><span>Período: ${escapar(gerarTextoPeriodo())}</span></div>
      </main></body></html>`
  }

  function imprimirRelatorio() {
    setVisualizarRelatorio(true)
  }

  function salvarRelatorioPdf() {
    setVisualizarRelatorio(true)
  }

  function imprimirDocumento() {
    const janela = iframeRelatorio.current?.contentWindow
    if (!janela) {
      alert('A prévia ainda não foi carregada. Tente novamente.')
      return
    }
    janela.focus()
    janela.print()
  }

  const resumoCards = [
    { titulo: 'Total de entradas', valor: formatarQuantidade(totalEntradas), detalhe: 'unidades no período', icone: 'entrada', cor: 'text-blue-600 bg-blue-50' },
    { titulo: 'Total de saídas', valor: formatarQuantidade(totalSaidas), detalhe: 'unidades no período', icone: 'saida', cor: 'text-rose-500 bg-rose-50' },
    ...(!empresaEhDega ? [
      {
        titulo: 'Saldo após despesas',
        valor: saldoAposDespesas === null ? '—' : formatarMoeda(saldoAposDespesas),
        detalhe: saldoAposDespesas === null
          ? 'Receitas ou despesas indisponíveis'
          : `Receita total − ${formatarMoeda(totalDespesasPeriodo)} em despesas; sem custos de produção`,
        icone: 'saldo',
        cor: 'text-emerald-600 bg-emerald-50',
      },
      { titulo: temEstimativas ? 'Vendas (com estimativas)' : 'Vendas de produtos', valor: formatarMoeda(totalValorVendido), detalhe: temEstimativas ? `${vendasSemPreco.length} saída(s) estimada(s) • ${vendasComPreco.length} com preço real` : 'Preços registrados nas saídas', icone: 'financeiro', cor: 'text-violet-600 bg-violet-50' },
      { titulo: 'Outras receitas', valor: totalOutrasReceitas === null ? '—' : formatarMoeda(totalOutrasReceitas), detalhe: 'Serviços e terceirizações · mesmo período', icone: 'financeiro', cor: 'text-cyan-700 bg-cyan-50' },
      { titulo: 'Receita total', valor: receitaTotal === null ? '—' : formatarMoeda(receitaTotal), detalhe: 'Vendas selecionadas + outras receitas da empresa', icone: 'financeiro', cor: 'text-blue-700 bg-blue-50' },
    ] : [
      { titulo: 'Produtos com estoque baixo', valor: formatarQuantidade(produtosComEstoqueBaixo.length), detalhe: 'dos produtos encontrados', icone: 'alerta', cor: 'text-amber-600 bg-amber-50' },
    ]),
  ]

  return (
    <section className="efr-report min-w-0 bg-transparent pb-8">
      <style>{ESTILOS_GRAFICOS}</style>
      {erroDespesas && <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{erroDespesas}</p>}
      {erroOutrasReceitas && <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{erroOutrasReceitas}</p>}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.24em] text-blue-600">Análise e inteligência</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Relatórios</h2>
          <p className="mt-1 max-w-full break-words text-sm leading-relaxed text-slate-500">Dados consolidados da {empresaAtiva?.nome || 'empresa'} para decisões mais seguras.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <button
            type="button"
            onClick={imprimirRelatorio}
            disabled={carregandoRelatorio}
            className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-60 sm:flex-none"
          >
            <Icone nome="impressora" tamanho={17} /> Imprimir
          </button>
          <button
            type="button"
            onClick={salvarRelatorioPdf}
            disabled={carregandoRelatorio}
            className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 sm:flex-none"
          >
            <Icone nome="baixar" tamanho={17} /> Visualizar PDF
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Icone nome="filtro" tamanho={18} /> Filtros do relatório</h3>
          <span className="text-xs text-slate-400">Combine os critérios para refinar os dados</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Período</label>
            <div className="flex min-w-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <input type="date" aria-label="Data inicial" value={dataInicial} onChange={(event) => setDataInicial(event.target.value)} className="min-w-0 w-1/2 bg-transparent py-3 text-xs text-slate-700 outline-none" />
              <span className="shrink-0 text-xs text-slate-400">–</span>
              <input type="date" aria-label="Data final" min={dataInicial} value={dataFinal} onChange={(event) => setDataFinal(event.target.value)} className="min-w-0 w-1/2 bg-transparent py-3 text-xs text-slate-700 outline-none" />
            </div>
          </div>
          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="busca-relatorio-produto">Produto</label>
            <input id="busca-relatorio-produto" value={buscaProduto} onChange={(event) => setBuscaProduto(event.target.value)} placeholder="Todos os produtos" className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="tipo-relatorio">Tipo</label>
            <select id="tipo-relatorio" value={tipoSelecionado} onChange={(event) => setTipoSelecionado(event.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
              <option value="todos">Entradas e saídas</option>
              <option value="entrada">Somente entradas</option>
              <option value="saida">Somente saídas</option>
            </select>
          </div>
          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="canal-relatorio">Canal de venda</label>
            <select id="canal-relatorio" value={canalSelecionado} onChange={(event) => setCanalSelecionado(event.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
              <option value="">Todos os canais</option>
              {canaisVenda.map((canal) => <option key={canal.valor} value={canal.valor}>{canal.pai ? '↳ ' : ''}{canal.nome}</option>)}
              <option value="__sem_canal__">Não informado</option>
            </select>
          </div>
          <button type="button" onClick={carregarRelatorio} disabled={carregandoRelatorio} className="w-full whitespace-nowrap rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 xl:w-auto">
            <span className="inline-flex items-center justify-center gap-2"><Icone nome="aplicar" tamanho={17} /> Aplicar filtros</span>
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-400">Os filtros atualizam o relatório automaticamente. Canal de venda se aplica às saídas; entradas permanecem apenas no consolidado.</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {resumoCards.map((card) => (
          <div key={card.titulo} className="min-w-0 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${card.cor}`}>{<Icone nome={card.icone} tamanho={21} />}</div>
            <p className="text-xs font-medium text-slate-500">{card.titulo}</p>
            <strong className="mt-1 block break-words text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{carregandoRelatorio ? '...' : card.valor}</strong>
            <p className="mt-1 text-[11px] text-slate-400">{card.detalhe}</p>
          </div>
        ))}
      </div>

        <div className={`mt-6 grid grid-cols-1 gap-5 ${empresaEhDega ? '' : 'lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]'}`}>
        {!empresaEhDega && (
          <div className="min-w-0 h-full rounded-2xl border border-slate-100 bg-white p-4 shadow-sm print:break-inside-avoid sm:p-5">
            <h3 className="text-xl font-bold text-slate-900">Produtos mais vendidos</h3>
            <p className="mt-1 text-xs text-slate-500">
              Quantidade por identificador único. Role para ver todos.
            </p>

            {carregandoRelatorio ? (
              <div className="mt-6 flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
                Carregando gráfico...
              </div>
            ) : dadosGraficoMaisVendidos.length > 0 ? (
              <div className="efr-chart-frame mt-5 max-h-[340px] overflow-y-auto overflow-x-hidden rounded-xl bg-white pr-1">
                {/* No celular as barras usam layout nativo: sem rolagem lateral ou nomes cortados. */}
                <div className="space-y-4 p-4 sm:hidden">
                  {dadosGraficoMaisVendidos.map((item) => {
                    const maior = Math.max(dadosGraficoMaisVendidos[0]?.saidas || 0, 1)
                    return (
                      <div key={item.produtoId} className="min-w-0">
                        <div className="mb-1.5 flex items-start justify-between gap-3 text-sm">
                          <span className="efr-chart-label min-w-0 break-words font-semibold leading-snug text-slate-700">{item.nomeCompleto}</span>
                          <strong className="efr-chart-label shrink-0 tabular-nums text-slate-900">{formatarQuantidade(item.saidas)}</strong>
                        </div>
                        <div className="efr-mobile-track h-3.5 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-blue-600" style={{ width: `${(item.saidas / maior) * 100}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="hidden w-full sm:block" style={{ height: alturaGraficoVendas }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={dadosGraficoMaisVendidos}
                      layout="vertical"
                      margin={{ top: 6, right: 73, left: 4, bottom: 8 }}
                      barCategoryGap="24%"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--efr-grid)" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fill: 'var(--efr-axis-muted)', fontSize: 13 }}
                        axisLine={{ stroke: 'var(--efr-grid)' }}
                        tickLine={false}
                        tickFormatter={(value) => Number(value).toLocaleString('pt-BR')}
                      />
                      <YAxis
                        type="category"
                        dataKey="produtoId"
                        width={190}
                        interval={0}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: 'var(--efr-axis)', fontSize: 12, fontWeight: 500 }}
                        tickFormatter={(id) => nomesProdutosGrafico.get(id) || id}
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--efr-hover)' }}
                        formatter={(value) => [Number(value).toLocaleString('pt-BR'), 'Saídas']}
                        labelFormatter={(id) => nomesProdutosGrafico.get(id) || ''}
                        contentStyle={{
                          borderRadius: '12px',
                          backgroundColor: 'var(--efr-tooltip-bg)',
                          color: 'var(--efr-tooltip-text)',
                          border: '1px solid var(--efr-tooltip-border)',
                          boxShadow: 'var(--efr-tooltip-shadow)',
                        }}
                      />
                      <Bar
                        dataKey="saidas"
                        name="Saídas"
                        fill="#2563eb"
                        radius={[0, 7, 7, 0]}
                        maxBarSize={22}
                        background={{ fill: 'var(--efr-track)', radius: 7 }}
                        label={{
                          position: 'right',
                          fill: 'var(--efr-axis)',
                          fontSize: 12,
                          fontWeight: 600,
                          formatter: (value) => Number(value).toLocaleString('pt-BR'),
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Nenhuma saída registrada no período selecionado.
              </p>
            )}
          </div>
        )}

        <div className="min-w-0 h-full rounded-2xl border border-slate-100 bg-white p-4 shadow-sm print:break-inside-avoid sm:p-5">
          <h3 className="text-xl font-bold text-slate-900">Distribuição por canal</h3>
          <p className="mt-1 text-sm text-slate-500">{empresaEhDega ? 'Saídas agrupadas pelo canal principal, incluindo os secundários.' : 'Participação nas saídas por canal de venda.'}</p>
          {carregandoRelatorio ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Carregando canais...</p>
          ) : totalUnidadesCanais > 0 ? (
            <div className="mt-6 flex min-h-[230px] items-center justify-center"><GraficoRoscaCanais distribuicaoCanais={distribuicaoCanais} totalUnidadesCanais={totalUnidadesCanais} /></div>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Nenhuma saída encontrada para os filtros selecionados.
            </p>
          )}

        </div>
        </div>

         {!empresaEhDega && (
           <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
             <div className="border-b border-slate-100 px-5 py-4">
               <h3 className="text-lg font-bold text-slate-900">Outras receitas do período</h3>
               <p className="mt-1 text-xs text-slate-500">Serviços e terceirizações da SD Plásticos. Considera as datas, independentemente do filtro de produto, canal ou tipo.</p>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full min-w-[550px] text-left text-sm">
                 <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Recebimento</th><th className="px-5 py-3">Descrição</th><th className="px-5 py-3">Categoria</th><th className="px-5 py-3 text-right">Valor</th></tr></thead>
                 <tbody>
                   {outrasReceitas?.map(receita => <tr key={receita.id} className="border-t border-slate-100"><td className="whitespace-nowrap px-5 py-3">{formatarDataBrasil(receita.data_recebimento)}</td><td className="px-5 py-3 font-medium">{receita.descricao}</td><td className="px-5 py-3">{receita.categoria}</td><td className="whitespace-nowrap px-5 py-3 text-right font-bold">{formatarMoeda(receita.valor)}</td></tr>)}
                   {(!outrasReceitas || outrasReceitas.length === 0) && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">{outrasReceitas === null ? 'Dados indisponíveis ou carregando...' : 'Nenhuma outra receita neste período.'}</td></tr>}
                 </tbody>
               </table>
             </div>
             <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-right text-sm font-bold">Total: {totalOutrasReceitas === null ? '—' : formatarMoeda(totalOutrasReceitas)}</div>
           </div>
         )}

         <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-100 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Detalhamento por canal</h3>
              <p className="mt-1 text-sm text-slate-500">Consolidado por canal no período e nos filtros selecionados.</p>
            </div>
            <span className="text-sm font-medium text-slate-500">{formatarQuantidade(totalMovimentacoesCanais)} movimentações</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">Canal</th>
                  <th className="px-5 py-4 text-right">Movimentações</th>
                  <th className="px-5 py-4 text-right">Unidades</th>
                  {!empresaEhDega && <th className="px-5 py-4 text-right">Valor total*</th>}
                  <th className="px-6 py-4 text-right">Participação</th>
                </tr>
              </thead>
              <tbody>
                {!carregandoRelatorio && distribuicaoCanais.map((canal) => (
                  <tr key={canal.canal} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      <span className="mr-3 inline-block h-3 w-3 rounded-sm align-middle" style={{ backgroundColor: canal.cor }} />
                      {canal.canal}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-600">{formatarQuantidade(canal.movimentacoes)}</td>
                    <td className="px-5 py-4 text-right tabular-nums font-semibold text-slate-900">{formatarQuantidade(canal.total)}</td>
                    {!empresaEhDega && <td className="px-5 py-4 text-right tabular-nums font-semibold text-slate-900">{formatarMoeda(canal.valorTotal)}</td>}
                    <td className="px-6 py-4 text-right tabular-nums font-bold text-blue-700">{canal.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</td>
                  </tr>
                ))}
                {!carregandoRelatorio && distribuicaoCanais.length === 0 && (
                  <tr><td colSpan={empresaEhDega ? 4 : 5} className="px-6 py-8 text-center text-slate-500">Nenhuma movimentação encontrada.</td></tr>
                )}
                {carregandoRelatorio && (
                  <tr><td colSpan={empresaEhDega ? 4 : 5} className="px-6 py-8 text-center text-slate-500">Carregando detalhamento...</td></tr>
                )}
              </tbody>
              {!carregandoRelatorio && distribuicaoCanais.length > 0 && (
                <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                  <tr>
                    <td className="px-6 py-4">Total</td>
                    <td className="px-5 py-4 text-right">{formatarQuantidade(totalMovimentacoesCanais)}</td>
                    <td className="px-5 py-4 text-right">{formatarQuantidade(totalUnidadesCanais)}</td>
                    {!empresaEhDega && <td className="px-5 py-4 text-right">{formatarMoeda(distribuicaoCanais.reduce((total, canal) => total + canal.valorTotal, 0))}</td>}
                    <td className="px-6 py-4 text-right">{totalUnidadesCanais > 0 ? '100%' : '0%'}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          {empresaEhDega && detalhesCanaisDega.length > 0 && (
            <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
              <h4 className="text-sm font-bold text-slate-800">Detalhamento dos canais secundários</h4>
              <p className="mt-1 text-xs text-slate-500">Os valores abaixo já estão incluídos nos totais dos canais principais acima.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {detalhesCanaisDega.map(canal => {
                  const pai = canaisVenda.find(c => c.valor === canal.chave)?.pai
                  return <div key={canal.chave} className="rounded-xl border border-slate-200 px-3 py-3 text-sm">
                    <div className="font-semibold text-slate-800">{pai ? '↳ ' : ''}{canal.nome}</div>
                    {pai && <div className="mt-0.5 text-[11px] text-slate-400">Principal: {formatarCanalVenda(pai)}</div>}
                    <div className="mt-2 font-bold text-blue-700">{formatarQuantidade(canal.total)} un. <span className="text-xs font-normal text-slate-500">· {formatarQuantidade(canal.movimentacoes)} movimentações</span></div>
                  </div>
                })}
              </div>
            </div>
          )}
          {!empresaEhDega && (
            <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-500 space-y-1">
              <p><strong className="text-slate-700">Valores com preço histórico:</strong> {formatarMoeda(valorConfirmado)} ({vendasComPreco.length} saídas).</p>
              <p><strong className="text-slate-700">Valores estimados:</strong> {formatarMoeda(valorEstimado)} ({vendasSemPreco.length} saídas antigas sem preço registrado).</p>
              {temEstimativas && <p>* Total combina preços reais registrados e estimativas pelos preços atuais dos produtos. Não corresponde necessariamente ao faturamento histórico confirmado.</p>}
            </div>
          )}
        </div>

      {empresaEhDega && (!canalSelecionado || canalSelecionado === 'lojistas') && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <h3 className="text-base font-extrabold text-slate-900">Lojistas — detalhamento das saídas</h3>
            <p className="mt-1 text-xs text-slate-500">Data, nome do lojista, produto e quantidade. Os registros seguem os filtros aplicados e também aparecem no PDF.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-5 py-3">Data</th><th className="px-5 py-3">Nome</th><th className="px-5 py-3">Item</th><th className="px-5 py-3 text-right">Quantidade</th></tr>
              </thead>
              <tbody>
                {vendasLojistas.map((venda, indice) => (
                  <tr key={`${venda.produtoId}-${venda.data}-${indice}`} className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatarDataBrasil(venda.data)}</td>
                    <td className="px-5 py-3 font-semibold text-slate-800">{venda.nomeLojista || 'Não informado'}</td>
                    <td className="px-5 py-3 text-slate-600">{venda.produto}</td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-800">{formatarQuantidade(venda.quantidade)}</td>
                  </tr>
                ))}
                {!vendasLojistas.length && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">Nenhuma saída para lojistas no período.</td></tr>}
              </tbody>
              <tfoot className="bg-blue-50 text-blue-800"><tr>
                <td colSpan={3} className="px-5 py-3 font-bold">Total de Lojistas</td>
                <td className="px-5 py-3 text-right font-extrabold">{formatarQuantidade(vendasLojistas.reduce((total, v) => total + v.quantidade, 0))}</td>
              </tr></tfoot>
            </table>
          </div>
        </div>
      )}

      {visualizarRelatorio && (
        <div className="efr-preview-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setVisualizarRelatorio(false) }}>
          <div className="efr-preview-panel" role="dialog" aria-modal="true" aria-label="Prévia do relatório do período">
            <header className="efr-preview-header">
              <div><strong>Relatório do período</strong><p>{empresaAtiva?.nome} · Prévia do documento A4</p></div>
              <button type="button" className="efr-preview-close" onClick={() => setVisualizarRelatorio(false)} aria-label="Fechar prévia">×</button>
            </header>
            <div className="efr-preview-layout">
              <aside className="efr-preview-aside">
                <span className="efr-preview-eyebrow">PRONTO PARA CONFERIR</span>
                <h3>Seu relatório, bem apresentado.</h3>
                <p>Indicadores atualizados, canais detalhados e histórico da empresa em um documento organizado.</p>
                <span className="efr-preview-tag">A4 vertical</span>
                <button type="button" className="efr-preview-print" onClick={imprimirDocumento}>Imprimir / Salvar PDF</button>
                <p>Na impressão, escolha <strong>Salvar como PDF</strong> e desative cabeçalhos e rodapés do navegador.</p>
              </aside>
              <div className="efr-preview-body"><iframe ref={iframeRelatorio} title="Documento A4 para conferência" srcDoc={criarDocumentoRelatorio()} /></div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function Relatorios({ empresaAtiva }) {
  return <RelatoriosConteudo key={empresaAtiva?.id || 'sem-empresa'} empresaAtiva={empresaAtiva} />
}

export default Relatorios