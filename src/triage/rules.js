// src/triage/rules.js — modelden önce bakılan sabit kurallar
// Metin küçük harfe çevrilmiş, Türkçe karakterleri sadeleştirilmiş halde gelir ("göğsümde" -> "gogsumde").
// Acil kuralları bilerek geniş tutuldu: gereksiz uyarmak, gerçek bir acili kaçırmaktan iyidir.

const CRISIS = [
  /\bintihar/, /\bkendim[ie] (oldur|zarar|asmak)/, /\byasamak istemiyorum/, /\bolmek istiyorum/, /\bcanima kiy/,
];

const EMERGENCY = [
  // kalp krizi olabilecek göğüs ağrısı
  /\bgog(u)?s\w* (\w+ ){0,3}(baski|sikis)/,
  /\bgog(u)?s\w* (\w+ ){0,3}(agri|sanci).*\b(nefes|sol kol|kolum|cenem|soguk ter|bayil)/,
  /\b(nefes|sol kol|kolum|cenem|soguk ter)\w* .*\bgog(u)?s\w* (\w+ ){0,3}(agri|sanci)/,
  // nefes ve alerji
  /\bnefes\w* al(am|m)i?yor/, /\bnefes alma(kta|da)? (cok )?(zor|guc)/, /\b(dil|bogaz|dudak|yuz)\w* sis\w*.*\bnefes/,
  // inme
  /\b(yuz|agz|agiz)\w* (\w+ ){0,2}(kaydi|egildi|carpildi)/, /\b(aniden|birden|bir anda)\b.*\b(konusam|peltek|hissiz|uyus|tutmuyor|goremi)/,
  // bilinç ve nöbet
  /\bbilinc\w* (kapa|kaybe|yok|gitti)/, /\b(bayildi|kendinden gecti|havale geciriyor|nobet geciriyor)/,
  // kanama
  /\bkana\w* (\w+ ){0,2}(durmuyor|durduramiyor)/, /\b(asiri|siddetli|cok fazla) kana/, /\bsaat(te)? (bir )?ped/,
  // gebelik
  /\b(hamile|gebe)\w*.*\b(kanama\w*|siddetli (agri|sanci)|suyum geldi|hareket(leri)?(ni)? hisset(mi|me))/,
  // kemoterapide ateş
  /\bkemoterapi\w*.*\bates/,
  // zehirlenme
  /\bzehirlen/, /\b(cok fazla|kutu|avuc) (\w+ )?ilac\w* (ic|yut)/,
];

// Modelin veride az gördüğü ya da karıştırdığı kadın sağlığı konuları
const DEPARTMENT = [
  [/\b(meme|gog(u)?s)\w* (\w+ ){0,3}(kitle|sertlik|yumru|sislik|cokme|akinti|kizarik)/, ['genel_cerrahi']],
  [/\b(kitle|sertlik|yumru|sislik)\w* (\w+ ){0,2}(meme|gog(u)?s)\w*/, ['genel_cerrahi']],
  [/\bmeme kanseri|\bmamografi|\bmeme ultrason/, ['genel_cerrahi']],
  [/\bhpv|\bsmear|\brahim agzi|\bmenopoz/, ['kadin']],
  [/\bpolikistik|\bpkos\b/, ['kadin', 'endokrin']],
];

export const isCrisis = (t) => CRISIS.some((r) => r.test(t));
export const isEmergency = (t) => EMERGENCY.some((r) => r.test(t));
export const departmentRule = (t) => DEPARTMENT.find(([r]) => r.test(t))?.[1] ?? null;
