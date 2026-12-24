// Okada Dash: words we have a whole recorded sentence for (okada/sentences.json). Pure module.
export const IDS = ["gege_pencil", "sokoto_pants", "ibusun_bed", "ose_soap", "ibepe_papaya", "osan_orange", "obe_knife", "aso_cloth", "alubosa_onion", "digi_mirror", "sibi_spoon", "abo_plate", "isu_yam", "amala_amala", "ilekun_door", "bata_shoe", "buredi_bread", "fila_hat", "aago_clock", "kokoro_key", "oogun_medicine"];
const ids = new Set(IDS);
export const fit = { game: 'okada', job: 'apply', voices: 'any', minFocus: 1, roundSize: 6, curated: IDS, canUse: (w) => !!w && !!w.audio && !!w.image && !w.imageCheck && ids.has(w.id) };
