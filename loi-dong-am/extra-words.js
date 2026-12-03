// Which English words and spellings can take an extra last letter (night -> nightt), as espeak-ng reads
// them; made by tools/extra-words.py. Do not edit by hand.
const EXTRA_WORDS = {
  // one syllable, read differently with it
  no: `
al apr awl bawl been best beyond blayr bold bomb born bowl bryan buyer cal carl cawl chayr christ clim climb cold
corn cried cruz damn dead deaf deal dean deap dear deel deen deep deer died diet doesnt dont dried dual dumb earl
er erl espn est fawl fayr fer fold for form fowl fried from girl goin gold good gurl hawl hayr head her hieest hiv
hold hood horn host hymn hyur ibm id ip iv joan kal karl kawl klimb kold korn kried kwiet lamb layer layout lean
liam lied lok loyal mawl mayor meant naymd nooest nor norm of ok old omg or pal pawl payr pear pearl per perl
played player poem porn prayer prior purl put quiet read real rear reid rhithm rhythm royal ryan scrooed sean seoul
ser shood skrooed smawl sold son sowl stayed ster stuart sub tawl tewl thair than thumb told torn trial uk un usb
uv wawl whilst whom wolf wood zoan`,
  // longer, read the same with it
  yes: `
aboard about abowt abroad abserd absurd abuv achievd acquired acquisishun activist adapt adaptayshun adjust
administerd administurd admit adopt adult afraid afrayd afternoon afturnoon agreed aktivist alarm alcohol alert
aloan alot alright alurt amazon amid amsterdam analist analyst anywayz apart arabik architect architekt around
artikul artistik asleap asleep avoid award awayk becaym becuz befor began begin begun behalf behayv behind behynd
bekaym bekum bekuz beleaf beleef belief belovd benefit berlin between bicycul campaign candidayt cared career
cartoon celebrayt cement certificayshun christofur civilizayshun combind compared complain complaint complayn
complaynd complaynt concentrayt concern conferm confirm confurm consekutiv consent conservativ consist contain
contayn contaynd control convert convurt copyright debayt deceest declarayshun declared default defawlt defeat
defeet defend defind definishun delayz delight demand democrat demokrat demonstrayt depend descent design desird
detail detect detekt detroit direct dispewt displayz distinct distinkt divizhun documentayshun domain domayn
donayshun durayshun edishun eksclusiv eksplicit elect elekt eliminayt employur enginear engineer enjoyz entur
enturd episoad equayshun eran evaluayt event evolooshun evrywun exact exakt exam except execooshun exekutiv
exhibishun exist expand expect expectayshun expedishun expekt explain explanayshun explayn explaynd explorayshun
expoaz expurt extend extent faced facilitayt feminist fewur fired flower forget forgiv forgot formayshun fotograf
foundayshun frederik fronteer frontier frustrayshun generayt guarantead guaranteed guitar habitat herself highur
himself hired holidayz hotel howard hurself ideal identificayshun ignord impakt implementayshun inclood indicayt
informayshun infunt injerd inklood insayn insist inspired instagram instal instead institoot intact intakt intayk
intend intent interact interakt interim internet interstayt intur invest investigayt invitayshun iran iron itself
journalist jurnalist kalendar kampaign kandidayt kared kareer kartoon koalishun kognitiv koncentrayt kondishun
konfigurayshun konjunkshun konstrukshun konsumpshun kontinued konvenshun konvikshun kopyright kreayshun leadership
lebanon leedership legit lineer liverpool livurpool locayshun lowur magnitood mainstreem maintain manufacturur
manufakturur marathon maryland maynstreem membership memburship migrayshun milan miracul mistayk myoozik myself
named negativ negotiayt newur northwest nowadayz nutrishun observayshun obtain obtayn obtaynd olivur operayt
organisayshun organizayshun origin outdoor outur overnight ovurnight owen ownership ownurship pakistan paragraf
participayt partnership partnurship patrol percent perfekshun persuit petishun playstayshun posishun powerd powur
powurd pozitiv predict prefur preparayshun prepared preservayshun pretend prevent prisonur prizonur proceed
produkshun profound propoaz protect pursuit quarterbak realistik recreayshun reflect reflekt refur regard registerd
registurd regret rehabilitayshun rekwest rekwired relakst relationship relativ relayt releaf releef releest relief
remain remayn remaynd remind remoat repair repeat repeet report represent representativ representayshun request
required reservayshun resign resolooshun resort respect respekt respond restorayshun restord result retain retayn
retaynd retern retired retreat retreet return reveal reveel reveeld revolooshun reward rezign rezist rezort rezult
rotayshun salvayshun scared scientifik securd select selekshun sensitiv septembur shared shower skared slowur
socialist solooshun southwest sovereign specialist submit subscripshun subskripshun substitoot superb superman
surveyz survur sustain telegraf telephoan therapist throughout throughowt tired tradishun transformayshun transfur
translayt transportayshun treasurur tuishun unclear uncleer uncul underground undergrownd understand understood
underwear unfair unkleer unknown unkul until updayt upgrayd upon upset vacayshun vancouvur vankouvur violayshun
voluntear volunteer withdrawal within without withowt yourself`,
};
if (typeof module !== 'undefined') module.exports = EXTRA_WORDS;
