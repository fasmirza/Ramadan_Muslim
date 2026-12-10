import { Reciter } from '../recitation.service';

/**
 * Well-known reciters: listed first in the picker, and the whole list when mp3quran.net can't be
 * reached. Ids are mp3quran.net "moshaf" ids (one per recording).
 */
export const POPULAR_RECITERS: Reciter[] = [
  { id: 123, name: "Mishary Alafasi", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/' },
  { id: 54, name: "Abdulrahman Alsudaes", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/' },
  { id: 102, name: "Maher Al Meaqli", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/' },
  { id: 53, name: "Abdulbasit Abdulsamad", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/' },
  { id: 31, name: "Saud Al-Shuraim", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/' },
  { id: 30, name: "Saad Al-Ghamdi", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/' },
  { id: 118, name: "Mahmoud Khalil Al-Hussary", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/' },
  { id: 112, name: "Mohammed Siddiq Al-Minshawi", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/' },
  { id: 4, name: "Shaik Abu Bakr Al Shatri", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/' },
  { id: 92, name: "Yasser Al-Dosari", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/' },
  { id: 86, name: "Nasser Alqatami", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/' },
  { id: 5, name: "Ahmad Al-Ajmy", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/' },
  { id: 74, name: "Ali Alhuthaifi", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/' },
  { id: 62, name: "Abdullah Al-Johany", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/abdullah-juhani/r1/' },
  { id: 60, name: "Abdullah Basfer", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/abdullah-basfar/r1/' },
  { id: 12, name: "Idrees Abkr", style: 'Murattal', server: 'https://cdn.mp3quran.net/audio/idrees-abkar/r1/' },
];
