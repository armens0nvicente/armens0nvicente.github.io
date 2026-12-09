/**
 * Contatos e redes — fonte única para todos os links do site (rodapé, modais, botões).
 * O e-mail só é usado como destino dos links (mailto); nunca aparece como texto na página.
 */
const EMAIL = 'armens0n43@gmail.com';
export const contact = {
  mailto: `mailto:${EMAIL}`,
  // Modal "Vamos criar algo juntos?" (pedido de 09/12): composição direta no Gmail / Outlook.com
  gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`,
  outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${EMAIL}`,
  linkedin: 'https://www.linkedin.com/in/armenson-vicente/',
  behance: 'https://www.behance.net/ArmensonVicente',
  location: 'Recife, Pernambuco — Brasil',
} as const;
