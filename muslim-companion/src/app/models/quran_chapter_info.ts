export class ChapterInfo {
    chapter_id: number;
    text: string;
    short_text: string;
    language_name: string;
    source: string
  }
  
  export interface RootObjectQuranChapterInfo {
      chapter_info: ChapterInfo;
  }