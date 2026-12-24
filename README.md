# No Coin — publicação segura na Vercel

1. Importe esta pasta como um projeto na Vercel.
2. Em **Settings → Environment Variables**, crie `ADMIN_PASSWORD` com o valor da senha do painel. Use Production e Preview conforme necessário.
3. Faça um novo deploy.

A senha não está no `index.html`: o login é validado pela função `/api/admin-login`, que cria um cookie `HttpOnly`, `Secure` e `SameSite=Lax` por 8 horas.

Observação: para proteger também gravações de códigos/moeda contra chamadas diretas, as regras do banco/API precisam validar esse cookie; o login já está separado do cliente e pronto para essa etapa.
