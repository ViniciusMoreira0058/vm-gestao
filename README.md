# VM Gestão · VM BARBEARIA

App interno de gestão da VM BARBEARIA (CNPJ 46.867.713/0001-58): Ideias, Estratégias, Mensagens, Pendências, Reuniões e Melhorias, com login da equipe.

- Site estático (HTML/CSS/JS, sem build) publicado na Vercel, projeto próprio `vm-gestao`.
- Banco e login: Supabase, projeto exclusivo `vm-barbearia`. Esquema e regras de acesso em `supabase/schema.sql`.
- A primeira conta criada vira **dono** e já entra liberada. As demais esperam o dono liberar na aba **Equipe**.
- `config.js` tem a URL e a chave *publishable* (pública por natureza). Nunca coloque a chave *secret* aqui.
- `supabase.js` é a biblioteca @supabase/supabase-js 2.45.4 (UMD), servida junto para não depender de CDN.
