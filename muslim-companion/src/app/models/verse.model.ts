export class Verses {
    id: number;
    verse_number: number;
    chapter_id: number;
    verse_key; string;
    text_madani: string;
    text_uthmani: string;
    verse_index: number;
    text_simple: string;
    text_indopak: string;
    juz_number: number;
    hizb_number: number;
    rub_number: number;
    text_uthmani_simple: string;
    sajdah: string;
    sajdah_number: number;
    text_imlaei: string;
    image_url: string;
    image_width: number;
    text_imlaei_simple: string;
    page_number: number;
    text_uthmani_tajweed: string;
    words: Words[];
    audio: Audio;
    translations: Translations[];
    code_v1: string;
    code_v2: string
}


class Words {
    id: number;
    position: number;
    text_madani: string;
    text_simple: string;
    text_uthmani: string;
    text_indopak: string;
    audio: Audio;
    verse_key: string;
    class_name: string;
    line_number: number;
    char_type: string;
    text_imlaei: string;
    page_number: number;
    audio_url: string;
    location: string;
    char_type_name: string;
    code_v1: string
    code_v2: string;
    translation: Translation;
    transliteration: Transliteration;

}

class Translations {
    resource_id: number;
    resource_name: string;
    id: number;
    text: string;
    verse_id: number;
    language_id: number;
    language_name: string;
    verse_key: string;
    chapter_id: number;
    verse_number: number;
    juz_number: number;
    hizb_number: number;
    rub_number: number;
    page_number: number;
}


class Audio {
    url: string
    duration: number
    format: string
    segments: []
}


class Translation {
    language_name: string;
    text: string;
}

class Transliteration {
    language_name: string;
    text: string;
}



export interface RootObjectVerse {
    verses: Verses;
}