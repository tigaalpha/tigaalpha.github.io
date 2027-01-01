// Existing Thai equivalents of observed AI citations/impressions and targeted Thai search-intent articles, 2026-12-31.
// Exact, verified public paths only. No database writes, new URLs or external services.
const topics = {
  // January 1: Thai AI-overview question gap (external AI topic, not our citation).
  "microphone-vs-midi-how-an-app-hears-piano": {
    foreign: [],
    title: "เรียนเปียโนด้วยแอป: ไมโครโฟน, MIDI หรือคีย์บนหน้าจอ",
    answer: "ไมโครโฟนรับเสียงจริงจากห้อง ส่วน MIDI เป็นตัวอย่างของเส้นทางข้อมูลที่ส่งเหตุการณ์กดและปล่อยคีย์จากเครื่องดนตรีที่รองรับ จึงควรเลือกตามเครื่องและอุปกรณ์ หากยังไม่มีเปียโน TIGA ALPHA ให้เริ่มจำตำแหน่งคีย์บนจอได้โดยไม่ต้องต่อ MIDI หรือใช้ไมโครโฟน",
    exercise: "ก่อนซื้ออุปกรณ์เพิ่ม ให้ทดสอบหนึ่งคีย์ในวิธีที่จะใช้จริง: ถ้าเป็นเปียโนอะคูสติก ตรวจสิทธิ์ไมโครโฟนและลดเสียงรบกวน ถ้าเป็นเปียโนไฟฟ้า ตรวจว่ารุ่นเครื่องและเบราว์เซอร์รองรับ MIDI ก่อนต่อ หากยังตรวจเสียงหรือข้อมูลไม่ได้ ให้ทดลองคีย์บนหน้าจอก่อน ไม่จำเป็นต้องซื้อสายหรือเปลี่ยนเครื่องทันที",
    related: "wired-usb-and-wireless-midi-connection", relatedTitle: "วิธีตรวจการเชื่อมต่อเปียโนไฟฟ้าด้วย USB หรือ MIDI ไร้สาย",
    guide: "learn-piano-online",
  },
  // Thai search-demand pilot (Google Trends related queries, not AI citation evidence).
  "adult-beginner-piano-first-weeks": {
    foreign: [],
    title: "ผู้ใหญ่เริ่มเรียนเปียโนอย่างไร ถ้าไม่มีพื้นฐาน",
    answer: "ผู้ใหญ่เริ่มเรียนเปียโนได้แม้ไม่เคยอ่านโน้ตมาก่อน เริ่มจากหาตำแหน่งคีย์ ฝึกจังหวะและวางนิ้วทีละมือ วันละ 10–15 นาที แล้วค่อยเพิ่มความยากตามความแม่นยำ ไม่ต้องรีบเล่นสองมือหรือเล่นเพลงยาว",
    exercise: "ลองแบ่งเวลา 10 นาที: 2 นาทีหาคีย์โดในหลายช่วงเสียง, 5 นาทีกดคีย์ขาวห้าตัวทีละตัวช้า ๆ แล้วกลับทิศ, 3 นาทีทบทวนโดยไม่เกร็งนิ้ว บันทึกว่าทำซ้ำได้กี่รอบโดยไม่หยุดหรือเสียจังหวะ เปรียบเทียบกับตัวเองในวันต่อไป",
    related: "tiga-alpha-start-piano-at-fifty", relatedTitle: "เริ่มเรียนเปียโนตอนอายุห้าสิบ: จัดเวลาฝึกให้เข้ากับชีวิต",
    guide: "learn-piano-online",
  },
  "learn-piano-online-first-30-days": {
    foreign: [],
    title: "เรียนเปียโนด้วยตัวเอง 30 วันแรก ควรฝึกอะไรบ้าง",
    answer: "ให้ใช้เดือนแรกสร้างพื้นฐาน 4 ขั้น: รู้ตำแหน่งคีย์และนิ้ว รักษาจังหวะขณะอ่านโน้ต ฝึกท่อนสั้นจนต่อกันได้ และทบทวนข้อผิดพลาดจากการฟังตัวเอง การเรียนออนไลน์เริ่มจากกิจกรรมง่าย ๆ แล้วปรับตามผลการฝึก ไม่จำเป็นต้องเล่นเพลงยากให้จบภายใน 30 วัน",
    exercise: "ทำแบบทดสอบเดิมในวันที่ 1, 7, 14 และ 30: นับจังหวะสี่ครั้งให้เท่ากัน แตะคีย์ที่เลือกสี่ครั้งตามจังหวะ แล้วอ่านโน้ตง่าย ๆ ที่กำลังฝึกสองห้องในความเร็วเดิม ให้คะแนนตัวเอง 0–1 ในสามด้าน ได้แก่ คีย์ถูก จังหวะนิ่ง และมือผ่อนคลาย ใช้คะแนนเป็นแนวทางเลือกแบบฝึกวันถัดไป ไม่ใช่การรับรองระดับความสามารถ",
    related: "adult-first-month-piano-goals", relatedTitle: "ตั้งเป้าหมายเดือนแรกของการเรียนเปียโนสำหรับผู้ใหญ่",
    // The existing learning-guide block already links to the online learning page.
    guide: null,
  },
  "piano-trills-even-technique": {
    foreign: ["ja/piano-trills-even-technique", "en/piano-trills-even-technique"],
    title: "ทริล (Trill) คืออะไร และฝึกอย่างไรให้สม่ำเสมอ",
    answer: "ทริลคือการสลับโน้ตหลักกับโน้ตที่อยู่ถัดขึ้นไปอย่างรวดเร็วตามบริบทของเพลง จุดเริ่มต้นที่ดีคือความสม่ำเสมอและความผ่อนคลาย ไม่ใช่ความเร็วสูงสุด",
    exercise: "ลองสลับคีย์ที่อยู่ติดกันสองตัวช้า ๆ ให้แต่ละเสียงชัดเท่ากัน หยุดพักเมื่อมือเริ่มตึง แล้วลองใหม่โดยเพิ่มความเร็วทีละน้อย",
    related: "tiga-alpha-slow-practice-with-purpose", relatedTitle: "วิธีซ้อมช้าแบบมีเป้าหมายพร้อมคลิปสอน",
    guide: "learn-piano-online",
  },
  "alberti-bass-even-accompaniment": {
    foreign: ["zh/alberti-bass-even-accompaniment-zh"],
    title: "อัลเบอร์ตีเบส (Alberti bass) ฝึกมือซ้ายอย่างไร",
    answer: "อัลเบอร์ตีเบสคือการแยกเสียงคอร์ดในรูปต่ำ–สูง–กลาง–สูงซ้ำ ๆ เพื่อสร้างแนวคลอที่ไหลต่อเนื่อง ให้มือซ้ายเล่นเบากว่าทำนองเมื่อเหมาะกับเพลง",
    exercise: "ลองใช้โน้ตในคอร์ด C เมเจอร์หนึ่งคอร์ด ฝึกลำดับต่ำ–สูง–กลาง–สูงช้า ๆ ด้วยมือซ้าย ฟังให้เสียงสม่ำเสมอโดยไม่ฝืนข้อมือ แล้วค่อยเพิ่มความเร็ว",
    related: "tiga-alpha-left-hand-melody-practice", relatedTitle: "ฝึกความแม่นยำมือซ้ายพร้อมคลิปสอน",
    guide: "learn-piano-online",
  },
  "sequence-melody-repeated-at-new-pitch": {
    foreign: ["zh/sequence-melody-repeated-at-new-pitch-zh"],
    title: "ซีเควนซ์ทำนอง (Melodic sequence) คืออะไร",
    answer: "ซีเควนซ์คือการนำรูปแบบสั้น ๆ ของทำนองมาเล่นซ้ำที่ระดับเสียงสูงขึ้นหรือต่ำลง โดยยังรักษาแนวการเคลื่อนที่ของทำนอง การสังเกตรูปแบบนี้ช่วยอ่านและจำโน้ตเป็นกลุ่มได้",
    exercise: "ลองสร้างแบบฝึกสั้น ๆ จากคีย์ขาวสามตัวที่อยู่ติดกัน แล้วเริ่มรูปเดิมจากคีย์ถัดไป ฟังว่ารูปแบบคล้ายกันแต่ระดับเสียงเปลี่ยนไปอย่างไร ไม่จำเป็นต้องเล่นเพลงจริง",
    related: "tiga-alpha-five-finger-position-c-g", relatedTitle: "พื้นฐานการวางนิ้วพร้อมคลิปสอน",
    guide: "piano-course-online",
  },
  "wired-usb-and-wireless-midi-connection": {
    foreign: ["ja/wired-usb-and-wireless-midi-connection-ja"],
    title: "ต่อเปียโนไฟฟ้ากับแอปเรียนเปียโน ใช้ USB หรือ MIDI ไร้สาย",
    answer: "MIDI ส่งข้อมูลการกดคีย์และข้อมูลการเล่น ไม่ใช่เสียงเปียโนที่บันทึกจากไมโครโฟน หากอุปกรณ์รองรับ การต่อสาย USB มักเป็นทางเลือกที่ตรงไปตรงมา ส่วน MIDI ไร้สายต้องตรวจความเข้ากันได้และความหน่วง",
    exercise: "ตรวจว่าคีย์บอร์ดและอุปกรณ์ที่ใช้เรียนรองรับ MIDI แบบใด จากนั้นเชื่อมต่อและอนุญาตสิทธิ์ตามที่เบราว์เซอร์ร้องขอ ลองกดคีย์หนึ่งตัวก่อนเริ่มฝึกจริง หากไม่รองรับให้เริ่มจากคีย์บนหน้าจอได้",
    related: "microphone-vs-midi-how-an-app-hears-piano", relatedTitle: "ทำความเข้าใจการใช้ไมโครโฟนและ MIDI",
    guide: "learn-piano-online",
  },
  "dynamics-markings-pp-to-ff-reading": {
    foreign: ["zh/dynamics-markings-pp-to-ff-reading-zh"],
    title: "pp, p, mp, mf, f และ ff ในโน้ตเปียโนหมายถึงอะไร",
    answer: "สัญลักษณ์เหล่านี้แสดงระดับความดังเบาโดยเปรียบเทียบ ตั้งแต่ pp (เบามาก) ไปถึง ff (ดังมาก) ไม่ใช่ตัวเลขความดังตายตัว ระดับที่เหมาะสมขึ้นอยู่กับบริบทของเพลงและเครื่องดนตรี",
    exercise: "บนเปียโนจริงหรือคีย์บอร์ดที่รองรับน้ำหนักการกด ลองกดคีย์เดียวที่ระดับเบา ปานกลาง และดัง ฟังความต่างโดยไม่เกร็งมือ หากหน้าจอไม่รองรับน้ำหนักการกด ให้ใช้เครื่องดนตรีจริงฝึกส่วนนี้",
    related: "tiga-alpha-controlling-pianissimo-touch", relatedTitle: "เทคนิคคุมน้ำหนักเสียงพร้อมคลิปสอน",
    guide: "piano-teaching-online",
  },
  "repeated-notes-changing-fingers": {
    foreign: ["fr/repeated-notes-changing-fingers-fr"],
    title: "เล่นโน้ตซ้ำบนเปียโน ทำไมบางครั้งต้องเปลี่ยนนิ้ว",
    answer: "การเปลี่ยนนิ้วบนคีย์เดิมช่วยให้ท่ามือไม่ต้องออกแรงซ้ำที่นิ้วเดียว และช่วยรักษาความสม่ำเสมอเมื่อโน้ตซ้ำเร็วขึ้น ควรปล่อยคีย์ให้กลไกกลับพร้อมก่อนกดครั้งต่อไป",
    exercise: "เลือกคีย์เดียวแล้วกดสี่ครั้งด้วยจังหวะช้า ลองสลับนิ้ว 2 และ 3 โดยไม่เกร็งข้อมือ ฟังให้เสียงเท่ากัน หากยังไม่สม่ำเสมอให้ชะลอความเร็ว",
    related: "tiga-alpha-slow-practice-with-purpose", relatedTitle: "วิธีซ้อมช้าและคลิปแก้ปัญหานิ้วเล่นเร็ว",
    guide: "learn-piano-online",
  },
  "harmonic-minor-scale-raised-seventh": {
    foreign: ["es/harmonic-minor-scale-raised-seventh-es"],
    title: "สเกลไมเนอร์ฮาร์โมนิก ต่างจากไมเนอร์ธรรมชาติอย่างไร",
    answer: "สเกลไมเนอร์ฮาร์โมนิกมีขั้นที่เจ็ดสูงกว่าไมเนอร์ธรรมชาติครึ่งเสียง จึงเกิดเสียงนำที่ดึงไปหาโทนิกและช่วงเสียงระหว่างขั้นหกกับเจ็ดที่โดดเด่น",
    exercise: "ลองเปรียบเทียบสเกล A ไมเนอร์ธรรมชาติกับ A ไมเนอร์ฮาร์โมนิก โดยฟังเสียงขั้นเจ็ดก่อนกลับสู่ A ฝึกช้า ๆ ให้การเปลี่ยนตำแหน่งนิ้วผ่อนคลาย",
    related: "tiga-alpha-scale-accent-rotation-practice", relatedTitle: "วิธีฝึกสเกลให้ควบคุมนิ้วได้",
    guide: "piano-course-online",
  },
  "legato-and-staccato-two-touches-on-piano": {
    foreign: ["fr/legato-and-staccato-two-touches-on-piano-fr"],
    title: "เลกาโตกับสตัคคาโต เล่นต่างกันอย่างไร",
    answer: "เลกาโตทำให้เสียงต่อเนื่องเป็นวลี ส่วนสตัคคาโตทำให้เสียงแยกกันอย่างชัดเจน ความสั้นและน้ำหนักของเสียงควรสอดคล้องกับบริบท ไม่ใช่กดแรงหรือกระแทกทุกครั้ง",
    exercise: "ใช้คีย์ขาวติดกันสามตัว เล่นช้า ๆ รอบแรกให้เสียงเชื่อมกัน รอบที่สองปล่อยแต่ละคีย์ให้เกิดช่องว่างเล็กน้อย ฟังความแตกต่างและสังเกตว่ามือยังผ่อนคลาย",
    related: "tiga-alpha-five-finger-position-c-g", relatedTitle: "พื้นฐานวางนิ้วและรูปทรงมือ",
    guide: "learn-piano-online",
  },
  "piano-mordent-upper-lower-guide": {
    foreign: ["zh/piano-mordent-upper-lower-guide-zh"],
    title: "มอร์เดนต์บนกับมอร์เดนต์ล่างต่างกันอย่างไร",
    answer: "มอร์เดนต์เป็นโน้ตประดับสั้น ๆ ที่ไปยังโน้ตข้างเคียงแล้วกลับมาที่โน้ตหลัก มอร์เดนต์บนใช้เพื่อนบ้านด้านบน ส่วนมอร์เดนต์ล่างใช้ด้านล่าง ให้ดูเครื่องหมาย ยุค และบริบทของเพลงประกอบ",
    exercise: "แยกฝึกโน้ตหลักกับโน้ตข้างเคียงทีละด้านจากแบบฝึกที่สร้างเองที่คีย์บอร์ด เล่นช้า ๆ ให้เสียงทั้งสามชัดเจนก่อนรวมเข้าจังหวะของเพลง",
    related: "piano-trills-even-technique", relatedTitle: "เข้าใจการฝึกโน้ตประดับและการสลับนิ้ว",
    guide: "piano-course-online",
  },
  "accent-marks-types-how-to-play": {
    foreign: ["ru/accent-marks-types-how-to-play-ru"],
    title: "เครื่องหมายแอคเซนต์บนโน้ตเปียโนคืออะไร",
    answer: "แอคเซนต์บอกให้เน้นเสียงหรือจังหวะหนึ่งให้โดดเด่นกว่าสิ่งที่อยู่รอบ ๆ แต่ความโดดเด่นไม่ได้แปลว่าต้องกดแรงมากเสมอไป ควรสัมพันธ์กับระดับความดังเบาและแนวทำนอง",
    exercise: "บนเปียโนที่รองรับน้ำหนักการกด ลองกดคีย์เดิมสี่ครั้ง แล้วเน้นครั้งที่สองเพียงเล็กน้อยโดยรักษาจังหวะเดิม สลับตำแหน่งเสียงเน้นเพื่อฝึกการควบคุม",
    related: "tiga-alpha-scale-accent-rotation-practice", relatedTitle: "แบบฝึกการสลับเสียงเน้นในสเกล",
    guide: "piano-teaching-online",
  },
  "contrary-motion-scales-mirror": {
    foreign: ["zh/contrary-motion-scales-mirror-zh"],
    title: "ฝึกสเกลสองมือสวนทาง เริ่มจากอะไร",
    answer: "สเกลสวนทางคือการให้มือหนึ่งเคลื่อนไปทางเสียงสูง ขณะที่อีกมือเคลื่อนไปทางเสียงต่ำ หรือกลับกัน ช่วยฝึกการประสานมือและการเตรียมนิ้วก่อนเปลี่ยนตำแหน่ง",
    exercise: "เริ่มจากมือทั้งสองวางใกล้คีย์ C ตามช่วงเสียงที่สะดวก ฝึกเคลื่อนออกด้านนอกให้แต่ละมือเล่นช้าและพร้อมกัน หากจังหวะไม่ตรงให้ลดความเร็วหรือแยกฝึกมือก่อน",
    related: "tiga-alpha-five-finger-position-c-g", relatedTitle: "ฝึกตำแหน่งนิ้วพื้นฐานก่อนขยายช่วงสเกล",
    guide: "learn-piano-online",
  },
  "fixed-do-movable-do-solfege-difference": {
    foreign: ["ar/fixed-do-movable-do-solfege-difference-ar", "fr/fixed-do-movable-do-solfege-difference-fr"],
    title: "โดคงที่กับโดเคลื่อนที่ ใช้ฝึกหูต่างกันอย่างไร",
    answer: "โดคงที่ใช้ชื่อโดแทนเสียง C และชื่ออื่นแทนระดับเสียงคงที่ ส่วนโดเคลื่อนที่อ้างโดเป็นโทนิกของคีย์ที่กำลังเรียน ช่วยให้เห็นความสัมพันธ์ของขั้นเสียงเมื่อเปลี่ยนคีย์",
    exercise: "ลองฟังโทนิกของ C เมเจอร์และ G เมเจอร์ทีละคีย์ แล้วเรียกขั้นแรกว่าโดในระบบโดเคลื่อนที่ เปรียบเทียบกับชื่อคีย์จริงก่อนฝึกอ่านโน้ตต่อ",
    related: "beginner-black-keys-groups-of-two-and-three", relatedTitle: "หาตำแหน่งโน้ตจากกลุ่มคีย์ดำ",
    guide: "piano-course-online",
  },
  "ai-auto-harmonize-melody-chords": {
    foreign: ["zh/ai-auto-harmonize-melody-chords-zh"],
    title: "AI ช่วยเลือกคอร์ดให้ทำนองได้อย่างไร และควรตรวจอะไร",
    answer: "ระบบช่วยเลือกคอร์ดอาจใช้กฎทฤษฎีดนตรี สถิติ หรือแบบจำลองที่เรียนรู้จากข้อมูล แต่ทำนองเดียวกันรองรับคอร์ดได้หลายชุด จึงควรฟังและพิจารณาหน้าที่ของคอร์ดด้วยตนเอง",
    exercise: "เริ่มจากทำนองสั้น ๆ ที่สร้างเอง แล้วลองประกอบด้วยคอร์ดหลักในคีย์เดียวกัน เปรียบเทียบความรู้สึกของแต่ละคอร์ดและตรวจว่าทำนองกับเสียงประสานเข้ากันหรือไม่",
    related: "primary-chords-one-four-five", relatedTitle: "พื้นฐานคอร์ดหลัก I–IV–V บนเปียโน",
    guide: "piano-course-online",
  },
  "primary-chords-one-four-five": {
    foreign: ["ar/primary-chords-one-four-five-ar"],
    title: "คอร์ด I, IV และ V คืออะไร ทำไมมือใหม่ควรฝึก",
    answer: "คอร์ด I, IV และ V คือคอร์ดที่สร้างจากขั้นที่ 1, 4 และ 5 ของสเกล ในฮาร์โมนีแบบโทนัลมักใช้เป็นจุดตั้งต้นสำหรับฟังการเคลื่อนไหวจากโทนิกไปสู่โดมิแนนต์และกลับมา",
    exercise: "ในคีย์ C เมเจอร์ ลองกดคอร์ด C, F และ G แยกทีละคอร์ด ฟังความแตกต่าง ค่อย ๆ เปลี่ยนคอร์ดโดยวางมือใกล้ตำแหน่งเดิมที่เหมาะสม ไม่ต้องเล่นเพลงจริง",
    related: "ai-auto-harmonize-melody-chords", relatedTitle: "วิธีประเมินคอร์ดที่ระบบ AI แนะนำ",
    guide: "piano-course-online",
  },
  // Thai beginner jazz onboarding: an existing educational article, not an AI citation.
  "ii-v-i-progression-piano-guide": {
    foreign: [],
    title: "เรียนเปียโนแจ๊สออนไลน์ มือใหม่ควรเริ่มจากอะไร",
    answer: "ไม่จำเป็นต้องเล่นเร็วหรือรู้ทั้ง 12 คีย์ก่อนเริ่มแจ๊ส ให้รู้จักคอร์ดพื้นฐาน นับจังหวะสม่ำเสมอ แล้วค่อยฝึก ii–V–I ในคีย์เดียวก่อน TIGA ALPHA รองรับการเรียน 11 ภาษา พัฒนาจากประสบการณ์สอนเปียโน 22 ปีของครูอั้ม ครอบคลุมแนวแจ๊ส ป๊อป และคลาสสิก",
    exercise: "ลองฝึก 10 นาทีโดยไม่ต้องเล่นเพลงจริง: 2 นาทีแรกตบมือนับ 1–2–3–4 ช้า ๆ จากนั้น 4 นาทีให้กดคู่โน้ต F–C, F–B, E–B แยกเป็นคอร์ดละ 4 จังหวะ (เสียงที่ 3 และ 7 ของ Dm7, G7, Cmaj7) ใช้ 4 นาทีสุดท้ายฝึกมือซ้ายกดราก D, G, C แยกจากมือขวา เมื่อนับจังหวะต่อเนื่องครบ 3 รอบโดยไม่หยุด จึงค่อยรวมมือหรือเปลี่ยนคีย์",
    related: "primary-chords-one-four-five", relatedTitle: "ทบทวนคอร์ดหลัก I, IV และ V ก่อนเรียนแจ๊ส",
    guide: "piano-course-online",
    pathway: true,
  },
};
export const GEO_TH_SLUGS = Object.freeze(Object.keys(topics));
// Google AI Performance: two observed English articles have canonical Thai counterparts.
export const GEO_GOOGLE_AI_PAIRS = Object.freeze([
  "harpsichord-to-piano-history",
  "auto-tune-pitch-detection-piano-apps",
]);
const foreignToThai = new Map([
  ...Object.entries(topics).flatMap(([slug, t]) => t.foreign.map(p => [p, slug])),
  ...GEO_GOOGLE_AI_PAIRS.map(slug => ["en/" + slug, slug]),
]);
export const GEO_FOREIGN_PATHS = Object.freeze([...foreignToThai.keys()]);
export const stripGeoThBridge = html => html.replace(/<!--tg-geo-th:v\d+-->[\s\S]*?<!--\/tg-geo-th-->/g, "");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wrap = content => '<!--tg-geo-th:v1-->' + content + '<!--/tg-geo-th-->';

export const GEO_BING_LINK_PAIRS = Object.freeze([["es/pimpon-es-un-muneco-childrens-song-piano-es","pimpon-es-un-muneco-childrens-song-piano",33],["zh/accordion-bellows-reeds-bass-buttons-zh","accordion-bellows-reeds-bass-buttons",4],["zh/burgmuller-candeur-op100-opening-piece-zh","burgmuller-candeur-op100-opening-piece",4],["zh/why-piano-strings-thick-thin-bass-treble-structure-zh","why-piano-strings-thick-thin-bass-treble-structure",4],["ru/repeated-notes-changing-fingers-one-key-ru","repeated-notes-changing-fingers-one-key",2],["zh/gongche-notation-chinese-characters-zh","gongche-notation-chinese-characters",2],["zh/double-sharps-flats-note-raised-lowered-twice-zh","double-sharps-flats-note-raised-lowered-twice",2],["zh/chinese-tones-melody-ai-songwriting-zh","chinese-tones-melody-ai-songwriting",2],["zh/jingle-bells-piano-beginner-zh","jingle-bells-piano-beginner",2],["zh/ricercar-searching-imitative-form-zh","ricercar-searching-imitative-form",2],["zh/sforzando-fortepiano-sudden-dynamic-marks-zh","sforzando-fortepiano-sudden-dynamic-marks",2],["zh/looper-one-person-band-piano-zh","looper-one-person-band-piano",2],["zh/echo-dynamics-forte-then-piano-repeat-zh","echo-dynamics-forte-then-piano-repeat",2],["zh/turn-ornament-symbol-zh","turn-ornament-symbol",2],["zh/tie-vs-slur-curved-lines-zh","tie-vs-slur-curved-lines",2],["zh/staccato-types-touch-zh","staccato-types-touch",2],["zh/mp-mf-dynamics-levels-zh","mp-mf-dynamics-levels",2],["zh/passing-tones-neighbour-tones-smoother-line-zh","passing-tones-neighbour-tones-smoother-line",2],["en/chopin-nocturne-rubato-borrowed-time","chopin-nocturne-rubato-borrowed-time",1],["es/naming-intervals-on-the-keyboard-es","naming-intervals-on-the-keyboard",1],["es/grand-staff-treble-bass-clef-one-page-es","grand-staff-treble-bass-clef-one-page",1],["es/dynamic-markings-piano-forte-crescendo-es","dynamic-markings-piano-forte-crescendo",1]]);
const bingExercises = {"why-piano-strings-thick-thin-bass-treble-structure":["สายเปียโนเสียงต่ำกับเสียงสูงต่างกันอย่างไร","สายเสียงต่ำมักยาวและหนักกว่า โดยหลายสายมีลวดพันเพิ่มมวล ส่วนสายเสียงสูงมักสั้นและบางกว่า","ลองฟังเสียงต่ำและสูงอย่างละหนึ่งคีย์ เปรียบเทียบระดับเสียงและลักษณะการสั่น","piano-trills-even-technique"],"repeated-notes-changing-fingers-one-key":["ฝึกโน้ตซ้ำด้วยนิ้วสลับ","การสลับนิ้วช่วยให้มีเวลาคืนตัวระหว่างการกดคีย์เดิม","กดคีย์เดิมช้า ๆ ด้วยนิ้ว 2 และ 3 สลับกัน ให้จังหวะคงที่และมือผ่อนคลาย","tiga-alpha-slow-practice-with-purpose"],"double-sharps-flats-note-raised-lowered-twice":["ดับเบิลชาร์ปและดับเบิลแฟลตคืออะไร","เครื่องหมายดับเบิลชาร์ปหรือแฟลตปรับระดับเสียงขึ้นหรือลงสองครึ่งเสียงจากโน้ตธรรมชาติ แต่ยังคงชื่อโน้ตเดิมตามบริบท","หา G ดับเบิลชาร์ปบนคีย์บอร์ด เทียบกับ A แล้วอธิบายชื่อโน้ตให้ถูกต้อง","harmonic-minor-scale-raised-seventh"],"sforzando-fortepiano-sudden-dynamic-marks":["sfz กับ fp ต่างกันอย่างไร","sfz เน้นเสียงฉับพลัน ส่วน fp ให้เริ่มดังแล้วลดเป็นเบาทันที วิธีตีความขึ้นกับบริบท","ใช้เปียโนที่ตอบสนองน้ำหนักนิ้ว ลองกดคีย์เดียวด้วยน้ำหนักต่างกันโดยรักษาจังหวะ","dynamics-markings-pp-to-ff-reading"],"echo-dynamics-forte-then-piano-repeat":["ฝึกเสียงสะท้อนด้วยไดนามิก","แนวคิดเสียงสะท้อนคือเล่นวัสดุดนตรีเดิมด้วยระดับเสียงเบาลง","บนเปียโนที่ตอบสนองน้ำหนักนิ้ว ให้กดคีย์เดียวสี่ครั้งระดับดัง แล้วทำซ้ำเบาลงโดยไม่เปลี่ยนจังหวะ","dynamics-markings-pp-to-ff-reading"],"tie-vs-slur-curved-lines":["เส้นโยงเสียงกับเส้นโค้งวลีต่างกันอย่างไร","Tie เชื่อมโน้ตระดับเสียงเดียวกันให้มีระยะเวลารวม ส่วน slur บอกการเชื่อมวลีหรือการออกเสียงตามบริบท","ลองนับสี่จังหวะขณะกดคีย์เดียวค้าง แล้วทดลองเล่นสองคีย์ติดกันอย่างลื่นไหล","legato-and-staccato-two-touches-on-piano"],"staccato-types-touch":["ฝึก staccato ให้เสียงแยกชัด","Staccato เน้นการปล่อยเสียงสั้นและแยก ไม่ได้หมายความว่าต้องกดแรงขึ้น","กดคีย์เดียวสี่ครั้งด้วยจังหวะคงที่ ปล่อยคีย์ระหว่างเสียงแล้วฟังช่องว่าง","legato-and-staccato-two-touches-on-piano"],"mp-mf-dynamics-levels":["mp กับ mf ต่างกันอย่างไร","mp หมายถึงค่อนข้างเบา ส่วน mf หมายถึงค่อนข้างดัง ระดับจริงขึ้นกับบริบท","บนเปียโนที่ตอบสนองน้ำหนักนิ้ว ลองกดคีย์เดียวสลับสองระดับโดยไม่เปลี่ยนจังหวะ","dynamics-markings-pp-to-ff-reading"],"naming-intervals-on-the-keyboard":["วิธีนับคู่เสียงบนเปียโน","นับชื่อโน้ตโดยรวมทั้งต้นและปลาย เช่น C ถึง E เป็นคู่สาม ส่วนคุณภาพของคู่เสียงพิจารณาจากจำนวนครึ่งเสียง","หาคู่ C–E และ C–E♭ บนคีย์บอร์ด เปรียบเทียบจำนวนครึ่งเสียง","tiga-alpha-five-finger-position-c-g"],"dynamic-markings-piano-forte-crescendo":["อ่านเครื่องหมาย crescendo อย่างไร","Crescendo หมายถึงค่อย ๆ เพิ่มความดัง ไม่ใช่เพิ่มความเร็ว","บนเปียโนที่ตอบสนองน้ำหนักนิ้ว กดคีย์เดียวสี่ครั้งโดยเพิ่มความดังทีละน้อยและรักษาจังหวะ","dynamics-markings-pp-to-ff-reading"]};
const bingOfferCopy = {"es":[["TIGA ALPHA Premium es gratis durante 7 días; después, US$24.99 al mes.","Antes de registrarte puedes iniciar 3 actividades por navegador. Las nuevas cuentas elegibles reciben 7 días de Premium sin tarjeta. Si eliges suscribirte después, el plan en USD cuesta US$24.99 al mes."]],"ru":[["TIGA ALPHA Premium — 7 дней бесплатно, затем US$24.99 в месяц.","До регистрации можно начать 3 занятия в одном браузере. Новые аккаунты, имеющие право на пробный период, получают 7 дней Premium без карты. Если вы решите оформить подписку, тариф в USD — US$24.99 в месяц."]],"zh":[["免费试用高级版7天，之后每月¥176。","每个浏览器注册前可开始3次内置活动。符合条件的新账户可免费试用高级版7天，无需绑定银行卡；若之后选择订阅，人民币月费为¥176。"],["下载请到","无需下载，浏览器体验请访问"]]};
const patchBingPair = (html, lang, slug, root) => {
  const pair = GEO_BING_LINK_PAIRS.find(([f,t])=>lang==="th" ? t===slug : f===lang+"/"+slug);
  if (!pair) return null;
  const [foreign,th] = pair;
  const locale = foreign.split("/")[0];
  const code = locale==="zh" ? "zh-Hans" : locale;
  const alt = lang==="th" ? code : "th";
  const url = root+"/blog/"+(lang==="th" ? foreign : "th/"+th)+".html";
  const label = lang==="th" ? ({zh:"中文版本",ru:"Русская версия",es:"Versión en español",en:"English version"})[locale] : "อ่านฉบับภาษาไทย / Thai version";
  let clean = stripGeoThBridge(html);
  for (const [oldCopy,newCopy] of bingOfferCopy[lang] || []) clean=clean.split(oldCopy).join(newCopy);
  const tag='<link rel="alternate" hreflang="'+alt+'" href="'+url+'">';
  if (!new RegExp('<link\\s+[^>]*hreflang="'+alt+'"[^>]*>','i').test(clean))
    clean=clean.replace(/(<link rel="alternate" hreflang="x-default")/,tag+"$1");
  let body='<p class="meta"><a lang="'+alt+'" hreflang="'+alt+'" href="'+url+'">'+label+'</a></p>';
  const t=lang==="th" && bingExercises[slug];
  if(t) body+='<section aria-label="แบบฝึกเปียโน" style="margin:24px 0;padding:16px;border:1px solid #eadfd4;border-radius:14px;background:#fff7f1"><h2 style="margin-top:0">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><p><strong>ลองฝึก:</strong> '+esc(t[2])+'</p><p><a href="'+root+'/blog/th/'+t[3]+'.html">อ่านบทเรียนที่เกี่ยวข้อง</a> · <a href="'+root+'/?aid=th.'+slug+'#pathway">ทดลองกิจกรรมพื้นฐาน</a> ก่อนสมัครได้ 3 ครั้งต่อเบราว์เซอร์</p></section>';
  return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/,m=>m+wrap(body));
};

export function patchGeoThBridge(html, lang, slug, site = "https://www.tigaalpha.com") {
  const root = site.replace(/\/+$/, "");
  const bing = patchBingPair(html, lang, slug, root);
  if (bing !== null) return bing;
  if (lang === "th" && Object.hasOwn(topics, slug)) {
    const t = topics[slug];
    const clean = stripGeoThBridge(html);
    const block = wrap('<section aria-label="สรุปสำหรับผู้ฝึกเปียโน" style="margin:24px 0;padding:16px;border:1px solid #eadfd4;border-radius:14px;background:#fff7f1"><h2 style="margin-top:0">'+esc(t.title)+'</h2><p>'+esc(t.answer)+'</p><p><strong>ลองฝึก:</strong> '+esc(t.exercise)+'</p><p><a href="'+root+'/blog/th/'+t.related+'.html">'+esc(t.relatedTitle)+'</a>'+(t.guide ? ' · <a href="'+root+'/'+t.guide+'/">เลือกวิธีเรียนเปียโนออนไลน์ที่เหมาะกับคุณ</a>' : '')+'</p><p><a href="'+root+'/?aid=th.'+slug+(t.pathway ? '#pathway' : '')+'">ลองฝึกกับ TIGA ALPHA</a> ก่อนสมัครได้ 3 กิจกรรมต่อเบราว์เซอร์</p></section>');
    // Supplementary public summary; preserve all original HTML and existing lesson CTAs.
    return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + block);
  }
  if (lang === "th" && GEO_GOOGLE_AI_PAIRS.includes(slug)) {
    const url = root + "/blog/en/" + slug + ".html";
    let clean = stripGeoThBridge(html);
    const tag = '<link rel="alternate" hreflang="en" href="' + url + '">';
    // Preserve any existing alternate; the public Thai pages already name this English version.
    if (!/<link\s+[^>]*hreflang="en"[^>]*>/i.test(clean))
      clean = clean.replace(/(<link rel="alternate" hreflang="x-default")/, tag + "$1");
    const link = wrap('<p class="meta"><a lang="en" hreflang="en" href="'+url+'">อ่านฉบับภาษาอังกฤษ / English version</a></p>');
    return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + link);
  }
  const th = foreignToThai.get(lang + "/" + slug);
  if (!th) return html;
  const url = root + "/blog/th/" + th + ".html";
  let clean = stripGeoThBridge(html);
  // Thai is a verified, canonical counterpart, but these previously kept static pages lack its reciprocal hreflang.
  const tag = '<link rel="alternate" hreflang="th" href="' + url + '">';
  if (!clean.includes(tag)) {
    // Never overwrite an existing alternate for another Thai URL.
    if (!/<link\s+[^>]*hreflang="th"[^>]*>/i.test(clean))
      clean = clean.replace(/(<link rel="alternate" hreflang="x-default")/, tag + "$1");
  }
  const link = wrap('<p class="meta"><a lang="th" hreflang="th" href="'+url+'">อ่านฉบับภาษาไทย / Thai version</a></p>');
  return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + link);
}
