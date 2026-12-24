import type { Locale } from "../lib/trade/routes";

export const consentCopy: Record<Locale, {
  title:string; intro:string; policy:string; blocked:string; accept:string; reject:string; manage:string;
  preferences:string; applies:string; optional:string; analytics:string; analyticsDetails:string; ads:string;
  adsDetails:string; personalization:string; personalizationDetails:string; cancel:string; save:string;
}> = {
  en:{
    title:"Your cookie choices", intro:"With your permission, we use Google tags to measure site usage and ad performance.",
    policy:"Privacy and cookie policy", blocked:"Your browser couldn’t save cookie settings. Optional tracking stays off.",
    accept:"Accept", reject:"Reject", manage:"Manage Preferences", preferences:"Cookie preferences",
    applies:"Changes apply across Opervia’s websites. Essential storage keeps your choices and the website working.", optional:"Optional purposes",
    analytics:"Analytics", analyticsDetails:"Measure visits and feature usage.", ads:"Advertising measurement",
    adsDetails:"Measure which ads lead to a visit or demo.", personalization:"Personalized advertising",
    personalizationDetails:"Allow ads to be tailored to you. Requires advertising measurement.", cancel:"Cancel", save:"Save Preferences",
  },
  tr:{
    title:"Çerez tercihleriniz", intro:"İzninizle, site kullanımını ve reklam performansını ölçmek için Google etiketlerini kullanıyoruz.",
    policy:"Gizlilik ve çerez politikası", blocked:"Tarayıcınız çerez tercihlerini kaydedemedi. İsteğe bağlı izleme kapalı kalır.",
    accept:"Kabul et", reject:"Reddet", manage:"Tercihleri yönet", preferences:"Çerez tercihleri",
    applies:"Değişiklikler Opervia sitelerinde geçerlidir. Zorunlu depolama, tercihlerinizi saklamak ve sitenin çalışmasını sağlamak için kullanılır.", optional:"İsteğe bağlı amaçlar",
    analytics:"Analiz", analyticsDetails:"Site ziyaretlerini ve özelliklerin kullanımını ölçer.", ads:"Reklam ölçümü",
    adsDetails:"Hangi reklamların site ziyaretlerine veya demo kullanımına yol açtığını ölçer.", personalization:"Kişiselleştirilmiş reklamlar",
    personalizationDetails:"İlgi alanlarınıza göre reklam sunulmasına izin verir. Reklam ölçümünün açık olması gerekir.", cancel:"İptal", save:"Tercihleri kaydet",
  },
  ja:{
    title:"Cookieの設定", intro:"同意いただいた場合、サイトの利用状況や広告の効果を測定するためにGoogleタグを使用します。",
    policy:"プライバシーとCookieポリシー", blocked:"ブラウザーにCookieの設定を保存できませんでした。任意のトラッキングは無効のままです。",
    accept:"同意する", reject:"拒否する", manage:"設定を確認", preferences:"Cookieの詳細設定",
    applies:"設定はOperviaのウェブサイト全体に適用されます。必須の保存機能は、設定の保持とサイトの動作に使用します。", optional:"任意の利用目的",
    analytics:"アクセス解析", analyticsDetails:"訪問数や機能の利用状況を測定します。", ads:"広告効果の測定",
    adsDetails:"どの広告がサイトへの訪問やデモの利用につながったかを測定します。", personalization:"パーソナライズド広告",
    personalizationDetails:"お客様に合わせた広告の表示を許可します。広告効果の測定への同意が必要です。", cancel:"キャンセル", save:"設定を保存",
  },
};
