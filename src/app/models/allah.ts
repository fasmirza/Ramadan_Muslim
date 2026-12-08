
export class AllahData {
    en: EnglishName;
    name: String; 
    transliteration: String;
    number: Number;
}

class EnglishName {
    meaning: String;
}


export interface RootObjectAllah {
    data: AllahData[];
    code: Number;
    status: String;
}