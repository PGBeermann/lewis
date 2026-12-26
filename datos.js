/* Elementos representativos: v = electrones de valencia, g = grupo, en = electronegatividad (Pauling), z = número atómico */
const ELEM = {
  H:{n:'hidrógeno',v:1,g:1,en:2.20,z:1}, Be:{n:'berilio',v:2,g:2,en:1.57,z:4}, B:{n:'boro',v:3,g:13,en:2.04,z:5},
  C:{n:'carbono',v:4,g:14,en:2.55,z:6}, N:{n:'nitrógeno',v:5,g:15,en:3.04,z:7}, O:{n:'oxígeno',v:6,g:16,en:3.44,z:8},
  F:{n:'flúor',v:7,g:17,en:3.98,z:9}, Si:{n:'silicio',v:4,g:14,en:1.90,z:14}, P:{n:'fósforo',v:5,g:15,en:2.19,z:15},
  S:{n:'azufre',v:6,g:16,en:2.58,z:16}, Cl:{n:'cloro',v:7,g:17,en:3.16,z:17}, Br:{n:'bromo',v:7,g:17,en:2.96,z:35},
  I:{n:'yodo',v:7,g:17,en:2.66,z:53}, Xe:{n:'xenón',v:8,g:18,en:2.60,z:54}
};
const NIVELES = {
  1:{n:'Básico',d:'Enlaces sencillos y pares no enlazantes'},
  2:{n:'Intermedio',d:'Enlaces dobles y triples, y varios centros'},
  3:{n:'Avanzado',d:'Iones, carga formal, resonancia, radicales y excepciones al octeto'}
};
/* Cada solución: enlaces "i-j" sencillo, "i=j" doble, "i#j" triple; nb = electrones no enlazantes por átomo (impar = un desapareado).
   La primera solución es la que se muestra. esq = razón del esqueleto, nota = comentario al acertar, ex = excepción al octeto. */
const M = (id,nivel,f,nombre,atomos,q,sols,o={}) => ({id,nivel,f,nombre,q,at:atomos.split(' '),sols:sols.map(([e,nb,nota])=>({e:e.split(' '),nb,nota})),...o});
const RES = 'Hay resonancia: existen otras estructuras equivalentes en las que el doble enlace ocupa otra posición. La molécula real es un híbrido de todas ellas.';
const MOLS = [
  // Nivel 1
  M('h2',1,'H2','hidrógeno molecular','H H',0,[['0-1',[0,0]]]),
  M('f2',1,'F2','flúor molecular','F F',0,[['0-1',[6,6]]]),
  M('hcl',1,'HCl','cloruro de hidrógeno','H Cl',0,[['0-1',[0,6]]]),
  M('h2o',1,'H2O','agua','O H H',0,[['0-1 0-2',[4,0,0]]]),
  M('h2s',1,'H2S','sulfuro de hidrógeno','S H H',0,[['0-1 0-2',[4,0,0]]]),
  M('nh3',1,'NH3','amoníaco','N H H H',0,[['0-1 0-2 0-3',[2,0,0,0]]]),
  M('ph3',1,'PH3','fosfina','P H H H',0,[['0-1 0-2 0-3',[2,0,0,0]]]),
  M('ch4',1,'CH4','metano','C H H H H',0,[['0-1 0-2 0-3 0-4',[0,0,0,0,0]]]),
  M('ccl4',1,'CCl4','tetracloruro de carbono','C Cl Cl Cl Cl',0,[['0-1 0-2 0-3 0-4',[0,6,6,6,6]]]),
  M('ch3cl',1,'CH3Cl','clorometano','C H H H Cl',0,[['0-1 0-2 0-3 0-4',[0,0,0,0,6]]]),
  M('nf3',1,'NF3','trifluoruro de nitrógeno','N F F F',0,[['0-1 0-2 0-3',[2,6,6,6]]]),
  M('of2',1,'OF2','difluoruro de oxígeno','O F F',0,[['0-1 0-2',[4,6,6]]]),
  M('sih4',1,'SiH4','silano','Si H H H H',0,[['0-1 0-2 0-3 0-4',[0,0,0,0,0]]]),
  M('pcl3',1,'PCl3','tricloruro de fósforo','P Cl Cl Cl',0,[['0-1 0-2 0-3',[2,6,6,6]]]),
  M('hocl',1,'HOCl','ácido hipocloroso','O H Cl',0,[['0-1 0-2',[4,0,6]]],{esq:'En los oxoácidos el hidrógeno se une al oxígeno. El oxígeno puede formar dos enlaces y queda en el centro: H–O–Cl.'}),
  // Nivel 2
  M('o2',2,'O2','oxígeno molecular','O O',0,[['0=1',[4,4]]],{nota:'Los experimentos muestran que el O₂ es paramagnético: tiene dos electrones desapareados. La estructura de Lewis no logra representarlo; lo explica la teoría de orbitales moleculares.'}),
  M('n2',2,'N2','nitrógeno molecular','N N',0,[['0#1',[2,2]]]),
  M('co2',2,'CO2','dióxido de carbono','C O O',0,[['0=1 0=2',[0,4,4]]]),
  M('cs2',2,'CS2','disulfuro de carbono','C S S',0,[['0=1 0=2',[0,4,4]]]),
  M('hcn',2,'HCN','cianuro de hidrógeno','C H N',0,[['0-1 0#2',[0,0,2]]]),
  M('ch2o',2,'CH2O','metanal (formaldehído)','C H H O',0,[['0-1 0-2 0=3',[0,0,0,4]]]),
  M('cocl2',2,'COCl2','fosgeno','C O Cl Cl',0,[['0=1 0-2 0-3',[0,4,6,6]]]),
  M('c2h4',2,'C2H4','eteno (etileno)','C C H H H H',0,[['0=1 0-2 0-3 1-4 1-5',[0,0,0,0,0,0]]],{esq:'Los dos carbonos se unen entre sí y cada uno lleva dos hidrógenos. El hidrógeno siempre es terminal.'}),
  M('c2h2',2,'C2H2','etino (acetileno)','C C H H',0,[['0#1 0-2 1-3',[0,0,0,0]]],{esq:'Los dos carbonos se unen entre sí y cada uno lleva un hidrógeno: H–C–C–H.'}),
  M('c2h6',2,'C2H6','etano','C C H H H H H H',0,[['0-1 0-2 0-3 0-4 1-5 1-6 1-7',[0,0,0,0,0,0,0,0]]],{esq:'Los dos carbonos se unen entre sí y cada uno lleva tres hidrógenos.'}),
  M('ch3oh',2,'CH3OH','metanol','C O H H H H',0,[['0-1 0-2 0-3 0-4 1-5',[0,4,0,0,0,0]]],{esq:'La fórmula CH₃OH indica el orden: tres H van unidos al C y el último H va unido al O.'}),
  M('ch3nh2',2,'CH3NH2','metilamina','C N H H H H H',0,[['0-1 0-2 0-3 0-4 1-5 1-6',[0,2,0,0,0,0,0]]],{esq:'La fórmula CH₃NH₂ indica el orden: tres H van unidos al C y dos H van unidos al N.'}),
  M('h2o2',2,'H2O2','peróxido de hidrógeno','O O H H',0,[['0-1 0-2 1-3',[4,4,0,0]]],{esq:'Los dos oxígenos se unen entre sí y cada uno lleva un hidrógeno: H–O–O–H.'}),
  M('n2h4',2,'N2H4','hidracina','N N H H H H',0,[['0-1 0-2 0-3 1-4 1-5',[2,2,0,0,0,0]]],{esq:'Los dos nitrógenos se unen entre sí y cada uno lleva dos hidrógenos.'}),
  M('hcooh',2,'HCOOH','ácido metanoico (fórmico)','C O O H H',0,[['0=1 0-2 0-3 2-4',[0,4,4,0,0]]],{esq:'El C va en el centro, unido a un H y a los dos O. El hidrógeno ácido se une a uno de los oxígenos.'}),
  // Nivel 3
  M('nh4',3,'NH4','ion amonio','N H H H H',1,[['0-1 0-2 0-3 0-4',[0,0,0,0,0]]]),
  M('h3o',3,'H3O','ion hidronio (oxonio)','O H H H',1,[['0-1 0-2 0-3',[2,0,0,0]]]),
  M('oh-',3,'OH','ion hidróxido','O H',-1,[['0-1',[6,0]]]),
  M('cn-',3,'CN','ion cianuro','C N',-1,[['0#1',[2,2]]]),
  M('co',3,'CO','monóxido de carbono','C O',0,[['0#1',[2,2]]],{nota:'Es un caso llamativo: para que ambos átomos tengan octeto, el O queda con carga formal +1 y el C con −1, aunque el O sea más electronegativo.'}),
  M('o3',3,'O3','ozono','O O O',0,[['0=1 0-2',[2,4,6]]],{nota:RES}),
  M('so2',3,'SO2','dióxido de azufre','S O O',0,[['0=1 0-2',[2,4,6]],['0=1 0=2',[2,4,4],'Usaste la forma con dos dobles enlaces, en la que el S queda con 10 electrones y todas las cargas formales son 0. También se acepta la forma que cumple el octeto (S con +1 y un O con −1).']],{nota:RES+' Algunos textos dibujan dos dobles enlaces S=O, con 10 electrones en el S.'}),
  M('no2-',3,'NO2','ion nitrito','N O O',-1,[['0=1 0-2',[2,4,6]]],{nota:RES}),
  M('no3-',3,'NO3','ion nitrato','N O O O',-1,[['0=1 0-2 0-3',[0,4,6,6]]],{nota:RES}),
  M('co3',3,'CO3','ion carbonato','C O O O',-2,[['0=1 0-2 0-3',[0,4,6,6]]],{nota:RES}),
  M('hno3',3,'HNO3','ácido nítrico','N O O O H',0,[['0=1 0-2 0-3 3-4',[0,4,6,4,0]]],{nota:RES,esq:'El N va en el centro unido a los tres O. En los oxoácidos el hidrógeno se une a un oxígeno, no al átomo central.'}),
  M('n2o',3,'N2O','óxido de dinitrógeno','N N O',0,[['0#1 1-2',[2,0,6]],['0=1 1=2',[4,0,4],'Esta estructura es válida y contribuye al híbrido. La forma N≡N–O suele considerarse la más importante porque coloca la carga −1 en el O, el átomo más electronegativo.']],{nota:'Coloca la carga −1 en el O, el átomo más electronegativo. La forma N=N=O también contribuye al híbrido de resonancia.',esq:'El N va en el centro, unido al otro N y al O: N–N–O. El N es menos electronegativo que el O.',centro:1}),
  M('no',3,'NO','monóxido de nitrógeno (radical)','N O',0,[['0=1',[3,4]]],{ex:'Tiene 11 electrones, un número impar: el N queda con 7 electrones, uno de ellos desapareado.'}),
  M('no2',3,'NO2','dióxido de nitrógeno (radical)','N O O',0,[['0=1 0-2',[1,4,6]],['0=1 0-2',[2,4,5],'Colocaste el electrón desapareado en un O, con lo que todas las cargas formales son 0. Es una forma de resonancia aceptable; la mayoría de los textos lo dibuja en el N.']],{nota:RES,ex:'Tiene 17 electrones, un número impar: el N queda con 7 electrones, uno de ellos desapareado.'}),
  M('ch3r',3,'CH3','radical metilo','C H H H',0,[['0-1 0-2 0-3',[1,0,0,0]]],{ex:'Tiene 7 electrones, un número impar: el C queda con 7 electrones, uno de ellos desapareado.'}),
  M('ohr',3,'OH','radical hidroxilo','O H',0,[['0-1',[5,0]]],{ex:'Tiene 7 electrones, un número impar: el O queda con 7 electrones, uno de ellos desapareado. No lo confundas con el ion OH⁻, que tiene 8.'}),
  M('becl2',3,'BeCl2','cloruro de berilio (molécula gaseosa)','Be Cl Cl',0,[['0-1 0-2',[0,6,6]]],{ex:'El Be solo aporta 2 electrones y queda con 4 a su alrededor: es una excepción por octeto incompleto.'}),
  M('bf3',3,'BF3','trifluoruro de boro','B F F F',0,[['0-1 0-2 0-3',[0,6,6,6]]],{ex:'El B solo aporta 3 electrones y queda con 6 a su alrededor: es una excepción por octeto incompleto. Un doble enlace B=F dejaría carga +1 en el F, el elemento más electronegativo.'}),
  M('pcl5',3,'PCl5','pentacloruro de fósforo','P Cl Cl Cl Cl Cl',0,[['0-1 0-2 0-3 0-4 0-5',[0,6,6,6,6,6]]],{ex:'El P queda con 10 electrones a su alrededor: es una excepción por octeto expandido, posible a partir del período 3.'}),
  M('sf6',3,'SF6','hexafluoruro de azufre','S F F F F F F',0,[['0-1 0-2 0-3 0-4 0-5 0-6',[0,6,6,6,6,6,6]]],{ex:'El S queda con 12 electrones a su alrededor: es una excepción por octeto expandido, posible a partir del período 3.'}),
  M('xef2',3,'XeF2','difluoruro de xenón','Xe F F',0,[['0-1 0-2',[6,6,6]]],{ex:'El Xe queda con 10 electrones a su alrededor (3 pares no enlazantes y 2 enlaces): es una excepción por octeto expandido.'})
];
