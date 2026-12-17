# Trabalhe Conosco — Triunfo Dent's

Página "Trabalhe Conosco" do site da Triunfo Dent's: formulário de candidatura com upload de currículo.

## O que tem

- Faixa do topo no padrão das outras páginas do site (foto escurecida, título, linha vermelha, subtítulo e seta).
- Formulário completo: identificação, localização, objetivo, formação, cursos, experiência, competências, idiomas e currículo.
- No celular (telas abaixo de 640 px), o formulário vira 4 etapas com barra de progresso.
- Máscaras automáticas para CPF, telefone, CEP e datas.
- "+ Adicionar" em formação, cursos, experiência e idiomas.
- Competências em tópicos (digita e aperta Enter).
- Caixinhas "Não tenho cursos" e "Não tenho experiência".
- Validação: rola até o primeiro campo vazio e marca em vermelho os que faltam.
- Currículo: somente PDF, até 5 MB.

## Arquivos

```
index.html        a página
css/style.css     estilos
js/form.js        comportamento do formulário
assets/banner.*   foto da faixa do topo
```

## Modo de teste x envio de verdade

Com `data-endpoint=""` (como está), a página funciona em **modo de teste**: mostra um aviso amarelo e não envia nem salva nada.

Para salvar as candidaturas, coloque em `data-endpoint` (na tag `<form id="tc-form">` do `index.html`) o endereço que recebe o envio, por exemplo o do plugin no WordPress. O formulário envia tudo por `POST` como `multipart/form-data`, com o currículo no campo `curriculo`. Itens que se repetem chegam como listas (`nivel[]`, `empresa[]` etc.) e as competências chegam separadas por `;`.

## Tecnologias

HTML, CSS e JavaScript puros, sem dependências. Fonte Montserrat (Google Fonts).
