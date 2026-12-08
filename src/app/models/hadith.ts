export class HadithModel {
    languages: Languages[];
}

class Languages {
    en: String;
    ar: String;
}

export class HadithModelBook {

}



export interface RootBookObject {
    code: Number;
    Books: Books[];
}


export class Books {
    Book_ID: Number;
    Book_Name: String;
}


export interface RootBookObjectChapter {
    code: Number;
    Chapter: Chapter[];
}

export class Chapter {
    Chapter_ID: Number;
    Chapter_Name: String;
}

export interface RootBookObjectChapterDetails {
    code: Number;
    Chapter: ChapterHadith[];
}

export class ChapterHadith {
    Hadith_ID: Number;
    En_Text: String;
    En_Sanad: String;
}



export interface RootAllahNames {
    code: Number;
    status: String;
    data: Allah[];
}

export class Allah {
    en: EN;
    name: String;
    number: Number;
    transliteration: String;
}

export class EN {
    meaning: String;
}