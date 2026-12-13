/**
 * Se ejecuta antes de pintar: decide si toca la intro. Solo al entrar por la portada,
 * una vez por sesión, y nunca al volver de Cognito o de Stripe.
 */
export const INTRO_GATE = `try{
if(location.pathname==='/'&&!location.search&&!location.hash
&&!sessionStorage.getItem('intro')
&&!/amazoncognito|cognito|stripe/i.test(document.referrer)
&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
document.documentElement.dataset.intro='1';sessionStorage.setItem('intro','1')}
}catch(e){}`;
