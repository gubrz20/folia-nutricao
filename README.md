# Fólia Nutrição Integrada

Aplicação fictícia desenvolvida para a disciplina de Criação de Sites. A nutricionista Marina Vale, seu registro e os atendimentos são exemplos acadêmicos.

## Executar

Abra Geral/index.html em um navegador moderno ou execute `python3 -m http.server 8000 --directory Geral` e acesse http://localhost:8000. A aplicação usa HTML5, CSS Grid, Flexbox, media queries e JavaScript sem dependências.

## Avaliar o projeto

1. Navegue por Início, Sobre e Serviços. Filtre categorias e abra os detalhes de um atendimento.
2. Adicione serviços, altere quantidades e remova itens no resumo. Confira o total.
3. Escolha uma data e um horário disponível para o primeiro atendimento. Horários vencidos, ocupados por exemplo e já confirmados neste navegador ficam bloqueados.
4. Use dados fictícios no formulário. Compare PIX, débito e crédito em até seis parcelas. O cálculo distribui eventuais centavos entre as parcelas.
5. Confirme e consulte o comprovante em Meu agendamento. Confira que o mesmo horário ficou indisponível.

O carrinho e a ocupação da agenda ficam no localStorage. O comprovante fica no sessionStorage da aba. Pagamentos são simulados e a disponibilidade é local ao navegador. Para pacotes, o fluxo reserva o primeiro encontro.

## Organização e referências

- Geral/index.html — estrutura semântica, navegação, apresentação e modal.
- Geral/style.css — identidade visual, cards, formulário e adaptação às telas.
- Geral/app.js — catálogo, seleção, datas, validações, pagamento e confirmação.
- Geral/img — fotografias locais. Prato: Anna Pelzer / Unsplash (photo-1512621776951-a57141f2eefd). Retrato ilustrativo: Thirdman / Pexels (5215024).
- Referências de navegação: https://www.doctoralia.com.br/ e https://zenklub.com.br/. Identidade, serviços e textos próprios.
