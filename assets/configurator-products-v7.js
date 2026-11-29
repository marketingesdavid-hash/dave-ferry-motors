/* Dave Ferry Motors v7 — single source of truth (draft branch).
   Availability is NOT verified: never enable checkout from this list alone. */
window.DFM_V7={
  models:[
    {id:"jack",name:"Jake",label:"Man"},
    {id:"sophie",name:"Sophie",label:"Woman"},
    {id:"child",name:"Ben",label:"Boy"},
    {id:"girl",name:"Emma",label:"Girl"}
  ],
  garments:[
    {id:"tshirt",label:"T-shirt"},
    {id:"hoodie",label:"Hoodie",hood:true,kangarooPocket:true},
    {id:"crewneck",label:"Crewneck",hood:false,kangarooPocket:false}
  ],
  colors:[
    {id:"black",label:"Black",hex:"#000000"},
    {id:"white",label:"White",hex:"#FFFFFF"},
    {id:"gray",label:"Grey",hex:null},
    {id:"khaki",label:"Military Green",hex:"#626B46"},
    {id:"burgundy",label:"Burgundy",hex:"#722F37"}
  ],
  portrait:{width:596,height:653,fit:"contain",position:"center"},
  // Print safety must be validated for each supplier garment before enabling checkout.
  checkoutRequiresVerifiedVariant:true
};
