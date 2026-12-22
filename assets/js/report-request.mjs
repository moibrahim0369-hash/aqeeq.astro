import { supabase } from '/supabase-client.js';

const byId = (id) => document.getElementById(id);
const statusBox = byId('rq-status');
const guest = byId('rq-guest');
const signed = byId('rq-signed');
const list = byId('rq-list');
const form = byId('rq-form');
const select = byId('rq-product');
const createButton = form.querySelector('button');
const products = new Map(Array.from(select.options).filter(o => o.value).map(o => [o.value, o.textContent]));
const labels = { requested: 'بانتظار السعر', quoted: 'السعر جاهز', verified: 'تم تأكيد التحويل', closed: 'مغلق' };
const referencePattern = /^[A-Za-z0-9٠-٩۰-۹][A-Za-z0-9٠-٩۰-۹ ./_-]{1,78}[A-Za-z0-9٠-٩۰-۹]$/;
const productFromUrl = new URL(location.href).searchParams.get('report');
if (products.has(productFromUrl)) select.value = productFromUrl;

let version = 0, sessionUser = null;
function node(parent, tag, value, className) {
  const child = document.createElement(tag);
  if (value) child.textContent = value;
  if (className) child.className = className;
  parent.append(child);
  return child;
}

function setStatus(message) { statusBox.textContent = message; }

async function refresh(message = '') {
  const run = ++version;
  const { data, error } = await supabase.auth.getSession();
  if (run !== version) return;
  signed.hidden = true;
  list.replaceChildren();
  sessionUser = data?.session?.user;
  if (error) {
    guest.hidden = false;
    setStatus('تعذّر التحقق من حسابك. أعد المحاولة.');
    return;
  }
  guest.hidden = !!sessionUser && !sessionUser.is_anonymous;
  if (!guest.hidden) { setStatus('متابعة الطلب تحتاج إلى حساب.'); return; }
  setStatus('جاري تحميل طلباتك…');
  signed.hidden = false;
  createButton.disabled = true;
  try {
    const [orders, refs] = await Promise.all([
      supabase.from('manual_report_requests').select('id,product,status,amount_minor,currency,transfer_details').order('created_at',{ascending:false}),
      supabase.from('manual_report_transfer_refs').select('request_id'),
    ]);
    if (run !== version) return;
    if (orders.error || refs.error) throw new Error('load');
    const submitted = new Set(refs.data.map(row => row.request_id));
    orders.data.forEach(row => render(row, submitted.has(row.id)));
    if (!orders.data.length) node(list,'p','لا توجد طلبات بعد. يمكنك إرسال طلب من النموذج أعلاه.');
    createButton.disabled = false;
    setStatus(message);
  } catch {
    if (run !== version) return;
    setStatus('تعذّر تحميل الطلبات الآن. لم يُطلب منك تحويل أي مبلغ.');
    const retry = node(list,'button','إعادة المحاولة','rq-secondary');
    retry.onclick = () => refresh();
  }
}

function render(row, submitted) {
  const card = node(list,'article',null,'rq-card');
  const head = node(card,'div',null,'rq-order-head');
  node(head,'h3',products.get(row.product) || 'تقرير شخصي');
  node(head,'span',row.status === 'quoted' && submitted ? 'التحويل قيد المراجعة' : labels[row.status],'rq-badge');
  const line = node(card,'p','رقم الطلب: ');
  node(line,'bdi',row.id,'rq-ref');
  if (row.status === 'requested') node(card,'p','السعر وطريقة التحويل سيظهران هنا بعد مراجعة طلبك.');
  if (row.status === 'verified') node(card,'p','تمت مراجعة التحويل يدويًا. هذه الصفحة لا تسلّم التقرير تلقائيًا.');
  if (row.status !== 'quoted') return;
  if (submitted) { node(card,'p','وصل رقم المعاملة. لا تعِد التحويل؛ سنراجع وصول المبلغ.'); return; }
  const amount = new Intl.NumberFormat('ar-EG',{style:'currency',currency:row.currency}).format(row.amount_minor / 100);
  node(card,'p',`السعر: ${amount}`);
  node(card,'p',row.transfer_details,'rq-quote');
  const proofForm = node(card,'form');
  proofForm.className = 'rq-card';
  const label = node(proofForm,'label','رقم المعاملة بعد التحويل');
  label.htmlFor = `ref-${row.id}`;
  const input = node(proofForm,'input');
  input.id = label.htmlFor; input.dir = 'ltr'; input.required = true; input.minLength = 3; input.maxLength = 80;
  input.autocomplete = 'off'; input.spellcheck = false;
  node(proofForm,'p','أدخل مرجع التحويل فقط. لا ترسل كلمة مرور أو رمز تحقق أو رقم بطاقة.','rq-note');
  const btn = node(proofForm,'button','إرسال رقم المعاملة','rq-action');
  const feedback = node(proofForm,'p'); feedback.setAttribute('role','status');
  proofForm.addEventListener('submit',async (event) => {
    event.preventDefault();
    const reference = input.value.trim(), run = version;
    if (!referencePattern.test(reference)) { feedback.textContent = 'راجع رقم المعاملة كما يظهر في إيصال التحويل.'; return; }
    btn.disabled = true;
    try {
      const { error } = await supabase.from('manual_report_transfer_refs').insert({request_id:row.id,reference});
      if (run !== version) return;
      if (error && error.code !== '23505') throw error;
      input.value = '';
      await refresh('رقم المعاملة قيد المراجعة. هذا ليس تأكيدًا للدفع.');
    } catch {
      if (run !== version) return;
      feedback.textContent = 'لم نتمكن من تأكيد حفظ الرقم. أعد تحميل طلباتك قبل المحاولة مرة أخرى.';
      btn.disabled = false;
    }
  });
}

form.addEventListener('submit',async (event) => {
  event.preventDefault();
  if (!sessionUser || sessionUser.is_anonymous || !products.has(select.value)) return;
  const run = version;
  createButton.disabled = true;
  try {
    const { error } = await supabase.from('manual_report_requests').insert({product:select.value});
    if (run !== version) return;
    if (error && error.code !== '23505') throw error;
    await refresh(error ? 'عندك طلب جارٍ لهذا التقرير.' : 'وصل طلبك. ستجد رقمه تحت «طلباتي». لا تحوّل أي مبلغ قبل مراجعة السعر.');
  } catch {
    if (run !== version) return;
    setStatus('لم نتمكن من تأكيد وصول الطلب. حدّث الصفحة وتحقق من «طلباتي».');
    createButton.disabled = false;
  }
});
byId('rq-reload').addEventListener('click', () => refresh());
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    ++version; sessionUser = null; list.replaceChildren(); signed.hidden = true; guest.hidden = false;
    setStatus('تم تسجيل الخروج.');
  } else if (event === 'SIGNED_IN') setTimeout(() => refresh(),0);
});
void refresh();
