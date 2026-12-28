import { ImageResponse } from "next/og";

export const alt = "Opervia. Better operations. Smarter business.";
export const size = {width:1200,height:630};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"space-between",padding:74,background:"#142D29",color:"#FFFFFF"}}>
      <div style={{fontSize:38,fontWeight:700,display:"flex"}}>Opervia</div>
      <div style={{display:"flex",flexDirection:"column",fontSize:88,fontWeight:700,letterSpacing:-4,lineHeight:1}}>
        <span>Better operations.</span><span style={{color:"#C5D8CC"}}>Smarter business.</span>
      </div>
      <div style={{fontSize:26,color:"#E9EEE7",display:"flex"}}>Business operations software · opervia.co</div>
    </div>,size);
}
