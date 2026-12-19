# Provador de pinguins

O provador é um site estático separado do portfólio. Envie aos clientes a URL da página inicial sem o trecho que começa em `#`. Esse trecho contém o visual individual e o apelido opcional.

## Receber um visual

O cliente escolhe as peças e toca em **Concluir**. Ele pode copiar o link ou abrir o WhatsApp com a mensagem preenchida. O envio depende da confirmação do cliente no WhatsApp. Não há cadastro nem banco de dados. O navegador guarda o último visual localmente.

Guarde o link recebido. Quem tiver o link poderá ver o apelido e o visual. O nome do arquivo PNG também guarda o código das peças. Para recuperar os IDs mesmo depois que o site sair do ar, rode na raiz do projeto, substituindo o exemplo pelo código ou pelo link completo entre aspas.

```powershell
node provador/recuperar.mjs "5-9236-6044-224-3158-101-1066-752-500"
```

O comando mostra a cor, os IDs por posição, os arquivos de origem e a disponibilidade de sprites. Ele não altera o portfólio. Antes de adicionar um cliente às salas, confira as animações das peças escolhidas. Algumas existem apenas para o cartão. A presença de um arquivo de sprite não garante todas as poses. Pins e fundos aparecem no cartão.

## Recriar o site

Use as dependências da raiz e o acervo original em `assets-master-media/media`. Execute na raiz do projeto.

```powershell
node provador/prepare.mjs
node provador/build.mjs
node provador/test.mjs
node node_modules/vite/bin/vite.js preview provador --host 127.0.0.1 --port 4198
```

O preparo lê as imagens do acervo, separa retratos inteiros de peças e ignora imagens ausentes ou sem pixels visíveis. Asas que existem apenas na camada traseira continuam disponíveis. O arquivo local `provador/audit.json` registra as exclusões. Nomes em inglês são usados quando o acervo não tem tradução. IDs sem cadastro que têm imagem aproveitável são classificados em `prepare.mjs`.

O build lê o telefone de `CONTACT.whatsappUrl` e gera `provador/dist`. Publique apenas o conteúdo dessa pasta em um projeto estático independente. A pasta `media` contém pacotes de PNGs indexados pelo catálogo. Os arquivos podem ser servidos sem funções de servidor. Não publique o acervo bruto, relatórios ou scripts de desenvolvimento.
