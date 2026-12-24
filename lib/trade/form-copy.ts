import type { Locale } from "./routes.ts";

export const formFields = [
  { id:"fullName", max:100, auto:"name" }, { id:"companyName", max:120, auto:"organization" },
  { id:"email", max:254, auto:"email", type:"email" }, { id:"phone", max:40, auto:"tel", type:"tel", optional:true },
  { id:"country", max:100, auto:"country-name" }, { id:"category", max:0, type:"select" },
  { id:"product", max:200 }, { id:"quantity", max:9, type:"quantity" },
  { id:"budget", max:100, optional:true }, { id:"destination", max:180 },
  { id:"reference", max:500, type:"url", optional:true, wide:true }, { id:"details", max:2500, type:"textarea", optional:true, wide:true },
] as const satisfies readonly { id:string; max:number; auto?:string; type?:string; optional?:boolean; wide?:boolean }[];

type Field = typeof formFields[number]["id"];
type FormCopy = {
  labels: Record<Field, string>; optional:string; choose:string; privacy:string; send:string; sending:string;
  success:string; previewSuccess:string; preview:string; disabled:string; error:string; fieldError:string;
  securityRequired:string; rate:string; security:{heading:string; loading:string; failed:string}; noScript:string;
};

export const formCopy: Record<Locale, FormCopy> = {
  en:{
    labels:{fullName:"Full name",companyName:"Company name",email:"Business email",phone:"Phone number",country:"Country",category:"Product category",product:"Product name or model",quantity:"Required quantity",budget:"Estimated budget",destination:"Delivery destination",reference:"Product reference URL",details:"Additional information"},
    optional:"optional",choose:"Select a category",privacy:"I have read the privacy policy.",send:"Send Inquiry",sending:"Sending…",success:"Your inquiry has been received.",previewSuccess:"The preview validated your inquiry. No email was sent.",preview:"Review preview. You can test the form with sample details. It does not send email.",disabled:"Online inquiries are currently unavailable. Please email us directly.",error:"We could not confirm receipt. Please try again or email us directly.",fieldError:"Check this field and try again.",securityRequired:"Complete the security check and try again.",rate:"Too many attempts. Wait a few minutes or email us directly.",
    security:{heading:"Security check",loading:"Loading security check…",failed:"The security check could not load. Reload the page or email us directly."}, noScript:"Enable JavaScript to use the form, or contact Opervia by email.",
  },
  tr:{
    labels:{fullName:"Adınız ve soyadınız",companyName:"Şirket adı",email:"İş e-posta adresi",phone:"Telefon numarası",country:"Ülke",category:"Ürün kategorisi",product:"Ürün adı veya modeli",quantity:"Gerekli miktar (adet)",budget:"Tahmini bütçe",destination:"Teslimat yeri",reference:"Ürün bağlantısı",details:"Ek bilgiler"},
    optional:"isteğe bağlı",choose:"Bir kategori seçin",privacy:"Gizlilik politikasını okudum.",send:"Talebi Gönder",sending:"Gönderiliyor…",success:"Talebiniz alındı.",previewSuccess:"Önizlemede talebiniz doğrulandı. E-posta gönderilmedi.",preview:"Bu bir önizlemedir. Formu örnek bilgilerle deneyebilirsiniz. E-posta gönderilmez.",disabled:"Şu anda çevrimiçi talep alınamıyor. Lütfen doğrudan e-posta gönderin.",error:"Talebinizin alındığını doğrulayamadık. Tekrar deneyin veya bize e-posta gönderin.",fieldError:"Bu alanı kontrol edip yeniden deneyin.",securityRequired:"Güvenlik kontrolünü tamamlayıp yeniden deneyin.",rate:"Çok fazla deneme yapıldı. Birkaç dakika bekleyin veya doğrudan e-posta gönderin.",
    security:{heading:"Güvenlik kontrolü",loading:"Güvenlik kontrolü yükleniyor…",failed:"Güvenlik kontrolü yüklenemedi. Sayfayı yenileyin veya e-posta gönderin."}, noScript:"Formu kullanmak için JavaScript’i etkinleştirin veya Opervia’ya e-posta gönderin.",
  },
  ja:{
    labels:{fullName:"お名前",companyName:"会社名",email:"勤務先メールアドレス",phone:"電話番号",country:"所在国",category:"製品分野",product:"製品名または型番",quantity:"希望数量",budget:"概算予算",destination:"配送先",reference:"製品の参考URL",details:"補足事項"},
    optional:"任意",choose:"製品分野を選択",privacy:"プライバシーポリシーを確認しました。",send:"問い合わせを送信",sending:"送信中…",success:"お問い合わせを受け付けました。",previewSuccess:"プレビューで入力内容を確認しました。メールは送信されていません。",preview:"確認用プレビューです。サンプル情報でフォームをお試しいただけます。メールは送信されません。",disabled:"現在、フォームからのお問い合わせは受け付けていません。メールでご連絡ください。",error:"受け付けを確認できませんでした。再度お試しいただくか、メールでご連絡ください。",fieldError:"入力内容をご確認ください。",securityRequired:"セキュリティチェックを完了してから、再度お試しください。",rate:"操作回数の上限に達しました。数分後に再度お試しいただくか、メールでご連絡ください。",
    security:{heading:"セキュリティチェック",loading:"セキュリティチェックを読み込んでいます…",failed:"セキュリティチェックを読み込めませんでした。ページを再読み込みするか、メールでご連絡ください。"}, noScript:"フォームを使用するにはJavaScriptを有効にしてください。メールでのお問い合わせも可能です。",
  },
};
