/**
 * Haven — Guided Sleep Body-Scan Relaxation ("Thiền Buông Thư") Engine
 * Script 1: THIỀN BUÔNG THƯ BÊN DÒNG SUỐI MÁT
 * Ambient Audio: Synthesized Forest Brook (Tiếng suối chảy róc rách) + 432Hz Harmonic Soundscape
 * Voice Guidance: Exact Vietnamese sentences with [Nghỉ Xs] pause timings + 30-minute sleep ambient timer.
 */

export interface MeditationCue {
  readonly id: string;
  readonly partIndex: number;
  readonly partTitleVi: string;
  readonly textVi: string;
  readonly textEn: string;
  readonly pauseAfterSeconds: number;
  readonly isFinalFadeOut?: boolean;
}

export interface MeditationPart {
  readonly index: number;
  readonly titleVi: string;
  readonly bodyRegionVi: string;
  readonly cues: readonly MeditationCue[];
}

export interface SleepMeditationScript {
  readonly id: string;
  readonly numberLabel: string;
  readonly titleVi: string;
  readonly settingVi: string;
  readonly soundscapeVi: string;
  readonly introAmbientSeconds: number;
  readonly defaultTotalDurationMinutes: number;
  readonly outroNoteVi: string;
  readonly parts: readonly MeditationPart[];
}

export const SCRIPT_1_BROOK_432HZ: SleepMeditationScript = {
  id: 'thien-buong-thu-dong-suoi-432hz',
  numberLabel: 'Kịch bản 1',
  titleVi: 'Thiền Buông Thư Bên Dòng Suối Mát',
  settingVi: 'Dòng suối trong lành giữa rừng tĩnh lặng.',
  soundscapeVi: 'Tiếng suối chảy róc rách êm dịu • Giọng nữ trầm ấm VieNeu-TTS.',
  introAmbientSeconds: 0,
  defaultTotalDurationMinutes: 30,
  outroNoteVi: 'Giọng đọc nhỏ dần và tắt hẳn — giữ tiếng suối chảy róc rách êm dịu đến hết phút 30.',
  parts: [
    {
      index: 1,
      titleVi: 'Phần 1: Kết nối hơi thở và sự nâng đỡ',
      bodyRegionVi: 'Hơi thở & Toàn thân',
      cues: [
        {
          id: 'p1-c1',
          partIndex: 1,
          partTitleVi: 'Phần 1: Kết nối hơi thở và sự nâng đỡ',
          textVi:
            'Hãy nằm xuống, để cơ thể bạn được nâng niu bởi mặt đất, như được ôm trọn trong vòng tay của đất mẹ dịu dàng.',
          textEn:
            'Lie down and let your body be held by the ground, as if resting in the gentle arms of the earth.',
          pauseAfterSeconds: 5,
        },
        {
          id: 'p1-c2',
          partIndex: 1,
          partTitleVi: 'Phần 1: Kết nối hơi thở và sự nâng đỡ',
          textVi:
            'Hãy khép nhẹ đôi mắt lại, thả lỏng từng nhịp thở, để mọi lo lắng của ngày dài tan dần như những làn khói mỏng, bay nhẹ trong gió.',
          textEn:
            'Gently close your eyes and soften each breath, letting the worries of the long day fade like thin wisps of smoke drifting on the wind.',
          pauseAfterSeconds: 8,
        },
        {
          id: 'p1-c3',
          partIndex: 1,
          partTitleVi: 'Phần 1: Kết nối hơi thở và sự nâng đỡ',
          textVi:
            'Bây giờ, hãy để tâm trí bạn trôi nhẹ theo hơi thở. Khi hít vào, cảm nhận làn khí mát lành chảy vào lồng ngực, như một dòng suối trong lành đang tưới mát từng tế bào. Khi thở ra, hãy thả lỏng, buông thư… để mọi căng thẳng theo hơi thở mà tan biến.',
          textEn:
            'Now let your mind drift lightly with your breath. As you breathe in, feel the cool, fresh air flow into your chest like a clear stream refreshing every cell. As you breathe out, relax and let go… let all tension dissolve with the breath.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p1-c4',
          partIndex: 1,
          partTitleVi: 'Phần 1: Kết nối hơi thở và sự nâng đỡ',
          textVi: 'Tôi biết ơn hơi thở này. Tôi biết ơn sự sống đang chảy tràn trong tôi.',
          textEn:
            'I am grateful for this breath. I am grateful for the life flowing through me.',
          pauseAfterSeconds: 10,
        },
      ],
    },
    {
      index: 2,
      titleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
      bodyRegionVi: 'Trán • Mắt • Khuôn mặt',
      cues: [
        {
          id: 'p2-c1',
          partIndex: 2,
          partTitleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
          textVi:
            'Bây giờ, hãy đưa sự chú ý về vùng trán. Cảm nhận sự mềm mại, buông lỏng từng nếp nhăn, từng nét căng trên trán. Hãy để trán bạn được buông thư, nhẹ nhàng và mềm mại như những áng mây lững lờ trôi trên bầu trời.',
          textEn:
            'Now bring your attention to your forehead. Feel it soften, releasing every line and every bit of tightness. Let your forehead rest, light and soft like clouds drifting slowly across the sky.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p2-c2',
          partIndex: 2,
          partTitleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
          textVi:
            'Di chuyển sự chú ý xuống đôi mắt. Hãy để đôi mắt khép lại thật êm đềm, thả lỏng, để ánh sáng của sự bình yên xoa dịu từng tế bào. Nếu đôi mắt đã mệt mỏi, hãy cho phép chúng nghỉ ngơi, trôi vào miền mơ dịu nhẹ.',
          textEn:
            'Move your attention down to your eyes. Let them close very gently and relax, letting the light of calm soothe every cell. If your eyes are tired, allow them to rest and drift into a soft dream.',
          pauseAfterSeconds: 8,
        },
        {
          id: 'p2-c3',
          partIndex: 2,
          partTitleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
          textVi: 'Tôi biết ơn đôi mắt. Tôi biết ơn đôi mắt đã nhìn ngắm thế giới này.',
          textEn:
            'I am grateful for my eyes. I am grateful that they have looked upon this world.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p2-c4',
          partIndex: 2,
          partTitleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
          textVi:
            'Tiếp tục thả lỏng cơ mặt, buông thư đôi má, thả lỏng đôi môi, để mọi căng thẳng tan đi như giọt sương tan vào ánh bình minh.',
          textEn:
            'Keep relaxing your face: release your cheeks, soften your lips, and let all tension melt away like dew in the morning light.',
          pauseAfterSeconds: 8,
        },
        {
          id: 'p2-c5',
          partIndex: 2,
          partTitleVi: 'Phần 2: Thư giãn vùng đầu và khuôn mặt',
          textVi:
            'Hãy để hàm dưới của bạn hơi tách nhẹ, lưỡi đặt êm ái bên trong khoang miệng. Mọi biểu cảm trên gương mặt lúc này đều được xóa nhòa, chỉ còn lại nét bình thản, dịu dàng.',
          textEn:
            'Let your lower jaw part slightly, your tongue resting softly inside your mouth. Every expression on your face fades now, leaving only calm and gentleness.',
          pauseAfterSeconds: 12,
        },
      ],
    },
    {
      index: 3,
      titleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
      bodyRegionVi: 'Cổ • Vai • Đôi tay',
      cues: [
        {
          id: 'p3-c1',
          partIndex: 3,
          partTitleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
          textVi:
            'Từ khuôn mặt, hãy nhẹ nhàng dẫn sự chú ý xuống vùng cổ và gáy. Cảm nhận hơi ấm lan tỏa, làm mềm đi những nút thắt mỏi mệt tích tụ suốt cả ngày dài.',
          textEn:
            'From your face, gently guide your attention down to your neck and the back of your neck. Feel warmth spreading, softening the tired knots gathered over the long day.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p3-c2',
          partIndex: 3,
          partTitleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
          textVi:
            'Di chuyển ý thức sang đôi vai. Hãy để đôi vai của bạn chìm sâu xuống mặt giường. Bạn không cần phải gồng mình gánh vác bất cứ điều gì vào lúc này nữa. Mọi trách nhiệm, mọi suy tư đều được đặt sang một bên. Đôi vai bạn trở nên nhẹ nhõm, mềm mại và hoàn toàn được nâng đỡ.',
          textEn:
            'Move your awareness to your shoulders. Let them sink deep into the bed. You do not need to carry anything right now. Every responsibility and every thought is set aside. Your shoulders become light, soft and fully supported.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p3-c3',
          partIndex: 3,
          partTitleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
          textVi: 'Tôi biết ơn đôi vai này đã luôn vững vàng nâng đỡ tôi qua bao bộn bề cuộc sống.',
          textEn:
            'I am grateful for these shoulders that have steadily carried me through the busyness of life.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p3-c4',
          partIndex: 3,
          partTitleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
          textVi:
            'Dòng chảy thư giãn tiếp tục lan xuống hai cánh tay… qua khuỷu tay… cẳng tay… cổ tay… và chạm tới từng đầu ngón tay. Cảm nhận đôi bàn tay đang nằm yên bất động, ấm áp và thảnh thơi. Không còn nắm giữ, không còn vội vã.',
          textEn:
            'The flow of relaxation continues down both arms… past the elbows… forearms… wrists… and reaches every fingertip. Feel your hands lying still, warm and at ease. Nothing to hold on to, nothing to hurry for.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p3-c5',
          partIndex: 3,
          partTitleVi: 'Phần 3: Buông thư vùng cổ, vai và đôi tay',
          textVi: 'Tôi biết ơn đôi tay đã giúp tôi làm việc, chăm sóc bản thân và kết nối yêu thương với cuộc đời.',
          textEn:
            'I am grateful for my hands, which help me work, care for myself and connect with life in love.',
          pauseAfterSeconds: 15,
        },
      ],
    },
    {
      index: 4,
      titleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
      bodyRegionVi: 'Ngực • Trái tim • Lưng • Bụng',
      cues: [
        {
          id: 'p4-c1',
          partIndex: 4,
          partTitleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
          textVi:
            'Bây giờ, hãy quay trở về với vùng ngực. Cảm nhận lồng ngực bạn khẽ nâng lên khi hít vào, và hạ xuống thật êm ái khi thở ra. Hơi thở lúc này đã trở nên chậm rãi, sâu lắng và tự nhiên như nhịp sóng vỗ bờ.',
          textEn:
            'Now return to your chest. Feel it rise softly as you breathe in and settle gently as you breathe out. Your breath is now slow, deep and natural, like waves reaching the shore.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p4-c2',
          partIndex: 4,
          partTitleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
          textVi:
            'Lắng nghe nhịp đập dịu dàng nơi trái tim. Trái tim bạn đã làm việc cần mẫn suốt cả ngày, và giờ là lúc nó được nghỉ ngơi trong sự bình an tuyệt đối.',
          textEn:
            'Listen to the gentle beat of your heart. Your heart has worked diligently all day, and now it can rest in complete peace.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p4-c3',
          partIndex: 4,
          partTitleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
          textVi: 'Tôi biết ơn trái tim luôn đập nhịp nhàng, nuôi dưỡng sự sống và tình yêu thương bên trong tôi.',
          textEn:
            'I am grateful for my heart, beating steadily, nourishing life and love within me.',
          pauseAfterSeconds: 15,
        },
        {
          id: 'p4-c4',
          partIndex: 4,
          partTitleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
          textVi:
            'Đưa sự chú ý ra phía sau lưng. Cảm nhận toàn bộ cột sống, từ đốt sống cổ xuống tận thắt lưng, đang trải dài và áp sát vào mặt đệm êm ái. Mọi áp lực dồn nén lên lưng đều tan biến, nhường chỗ cho cảm giác vững chãi và dễ chịu.',
          textEn:
            'Bring your attention to your back. Feel your whole spine, from your neck down to your lower back, lengthening and resting against the soft mattress. All the pressure on your back dissolves, leaving steadiness and comfort.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p4-c5',
          partIndex: 4,
          partTitleVi: 'Phần 4: Buông thư lồng ngực, lưng và vùng bụng',
          textVi:
            'Chuyển sự chú ý sang vùng bụng. Hãy để vùng bụng hoàn toàn mềm mại, không còn bất kỳ sự co thắt nào. Mọi cơ quan bên trong cơ thể đang được vỗ về, phục hồi và tái tạo năng lượng trong sự tĩnh lặng.',
          textEn:
            'Move your attention to your belly. Let it be completely soft, with no tightness at all. Every organ inside your body is being soothed, restoring and renewing its energy in the stillness.',
          pauseAfterSeconds: 15,
        },
      ],
    },
    {
      index: 5,
      titleVi: 'Phần 5: Buông thư đôi chân và bàn chân',
      bodyRegionVi: 'Đùi • Bắp chân • Bàn chân',
      cues: [
        {
          id: 'p5-c1',
          partIndex: 5,
          partTitleVi: 'Phần 5: Buông thư đôi chân và bàn chân',
          textVi:
            'Từ vùng hông, hãy để sự thư giãn chảy tràn xuống hai đùi… qua đầu gối… bắp chân… cổ chân… và lan tỏa khắp lòng bàn chân đến tận từng ngón chân.',
          textEn:
            'From your hips, let relaxation flow down your thighs… past your knees… calves… ankles… and spread across the soles of your feet to every toe.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p5-c2',
          partIndex: 5,
          partTitleVi: 'Phần 5: Buông thư đôi chân và bàn chân',
          textVi:
            'Cảm nhận đôi chân bạn đang nặng dần, chìm sâu vào sự êm ái của chiếc giường. Bao nhiêu bước đi, bao nhiêu chặng đường mệt nhoài của ngày hôm nay đều đang tan chảy vào mặt đất, trả lại sự thanh thản cho đôi chân.',
          textEn:
            'Feel your legs growing heavy, sinking into the softness of the bed. All the steps and all the tiring distances of today are melting into the ground, returning ease to your legs.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p5-c3',
          partIndex: 5,
          partTitleVi: 'Phần 5: Buông thư đôi chân và bàn chân',
          textVi: 'Tôi biết ơn đôi chân đã vững bước, đưa tôi đi qua biết bao hành trình.',
          textEn:
            'I am grateful for my legs, which have carried me steadily through so many journeys.',
          pauseAfterSeconds: 15,
        },
      ],
    },
    {
      index: 6,
      titleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
      bodyRegionVi: 'An toàn & Giấc ngủ sâu',
      cues: [
        {
          id: 'p6-c1',
          partIndex: 6,
          partTitleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
          textVi:
            'Lúc này, từ đỉnh đầu xuống tới tận các đầu ngón chân, toàn bộ cơ thể bạn là một khối thống nhất của sự bình yên, ấm áp và nhẹ bẫng.',
          textEn:
            'Now, from the top of your head to the tips of your toes, your whole body is one whole of peace, warmth and lightness.',
          pauseAfterSeconds: 10,
        },
        {
          id: 'p6-c2',
          partIndex: 6,
          partTitleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
          textVi:
            'Bạn đang được bảo vệ, được che chở trong không gian tĩnh mịch của màn đêm. Bên tai chỉ còn lại tiếng suối chảy róc rách, trong lành, cuốn trôi đi những suy nghĩ cuối cùng còn sót lại trong tâm trí.',
          textEn:
            'You are protected and sheltered in the quiet of the night. All you hear is the clear murmur of the stream, carrying away the last thoughts left in your mind.',
          pauseAfterSeconds: 12,
        },
        {
          id: 'p6-c3',
          partIndex: 6,
          partTitleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
          textVi:
            'Không cần cố gắng ngủ… cũng không cần điều khiển hơi thở nữa… Hãy cứ để cơ thể tự do trôi bồng bềnh trên dòng suối bình yên ấy…',
          textEn:
            'No need to try to sleep… no need to control your breath any more… Just let your body float freely on that peaceful stream…',
          pauseAfterSeconds: 15,
        },
        {
          id: 'p6-c4',
          partIndex: 6,
          partTitleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
          textVi: 'Tôi an toàn. Tôi bình yên. Tôi xứng đáng có một giấc ngủ sâu và trọn vẹn.',
          textEn:
            'I am safe. I am at peace. I deserve deep and complete sleep.',
          pauseAfterSeconds: 15,
        },
        {
          id: 'p6-c5',
          partIndex: 6,
          partTitleVi: 'Phần 6: Chìm vào giấc ngủ sâu',
          textVi: 'Hãy thả lỏng… buông thư… và chìm sâu vào giấc ngủ ngon…',
          textEn:
            'Relax… let go… and sink into a restful sleep…',
          pauseAfterSeconds: 0,
          isFinalFadeOut: true,
        },
      ],
    },
  ],
};

export interface YoutubeMeditationVideo {
  readonly id: string;
  readonly videoId: string;
  readonly watchUrl: string;
  readonly embedUrl: string;
  readonly channelName: string;
  readonly channelUrl: string;
  readonly badgeVi: string;
  readonly badgeEn: string;
  readonly titleVi: string;
  readonly titleEn: string;
  readonly descriptionVi: string;
  readonly descriptionEn: string;
  readonly durationSeconds: number;
  readonly blockedInMania?: boolean;
}

export const YOUTUBE_SLEEP_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-buong-thu-60p',
  videoId: 'sapc6pomW-Q',
  watchUrl: 'https://youtu.be/sapc6pomW-Q',
  embedUrl: 'https://www.youtube-nocookie.com/embed/sapc6pomW-Q?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌙 Buổi tối · 60 phút',
  badgeEn: '🌙 Evening · 60 min',
  titleVi: 'Thiền Buông Thư Trước Khi Ngủ — Haven 60 Phút',
  titleEn: 'Guided Sleep Body-Scan Relaxation — Haven 60 Min',
  descriptionVi:
    'Thư giãn sâu, buông bỏ căng thẳng và chìm vào giấc ngủ ngon cùng video chính thức từ kênh An Nhiên (60 phút).',
  descriptionEn:
    'Deep body-scan relaxation to release tension and drift into restful sleep (60 minutes, official An Nhiên channel).',
  durationSeconds: 3600,
};

export const YOUTUBE_MORNING_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-buoi-sang-7p',
  videoId: 'qWTiX1byCP4',
  watchUrl: 'https://youtu.be/qWTiX1byCP4',
  embedUrl: 'https://www.youtube-nocookie.com/embed/qWTiX1byCP4?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '☀️ Buổi sáng · 7 phút',
  badgeEn: '☀️ Morning · 7 min',
  titleVi: 'Thiền Buổi Sáng 7 Phút — Đón Ngày Mới Bằng Lòng Biết Ơn',
  titleEn: '7-Min Morning Gratitude Meditation — Welcome a New Day',
  descriptionVi:
    'Khởi đầu ngày mới nhẹ nhàng, tỉnh thức và tràn đầy lòng biết ơn cùng video chính thức từ kênh An Nhiên (7 phút).',
  descriptionEn:
    'Start your morning grounded, mindful, and filled with gratitude (7 minutes, official An Nhiên channel).',
  durationSeconds: 420,
};

export const YOUTUBE_MINDFULNESS_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-chanh-niem-20p',
  videoId: 'Os-j0KOdWH8',
  watchUrl: 'https://youtu.be/Os-j0KOdWH8',
  embedUrl: 'https://www.youtube-nocookie.com/embed/Os-j0KOdWH8?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌿 Chánh niệm · 20 phút',
  badgeEn: '🌿 Mindfulness · 20 min',
  titleVi: 'Thiền Chánh Niệm 20 Phút — Xoa Dịu Lo Âu, Trở Về Với Hiện Tại',
  titleEn: '20-Min Mindfulness Meditation — Ease Anxiety & Return to Present',
  descriptionVi:
    'Lắng nghe cơ thể, quan sát hơi thở và nhận diện suy nghĩ, cảm xúc trong hiện tại cùng video chính thức từ kênh An Nhiên (20 phút).',
  descriptionEn:
    'Listen to your body, observe your breath, and gently notice thoughts and emotions in the present moment (20 minutes, official An Nhiên channel).',
  durationSeconds: 1200,
};

export const YOUTUBE_MIDNIGHT_WAKE_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-tinh-giac-giua-dem-60p',
  videoId: '9oyA3rUw524',
  watchUrl: 'https://youtu.be/9oyA3rUw524',
  embedUrl: 'https://www.youtube-nocookie.com/embed/9oyA3rUw524?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌌 Tỉnh giấc giữa đêm · 60 phút',
  badgeEn: '🌌 Back to Sleep · 60 min',
  titleVi: 'Thiền Ngủ Ngon Khi Tỉnh Giấc Giữa Đêm — Haven 60 Phút',
  titleEn: 'Back-to-Sleep Guided Meditation (Middle of the Night) — Haven 60 Min',
  descriptionVi:
    'Dành riêng cho lúc tỉnh giấc lúc 2–3 giờ sáng: buông áp lực phải ngủ lại, thả lỏng toàn thân và trở về giấc ngủ êm cùng tiếng suối đêm & 432Hz (60 phút).',
  descriptionEn:
    'Designed for waking up at 2–3 AM: release the pressure to fall asleep, soften your body, and drift back to rest with gentle night brook & 432Hz (60 minutes).',
  durationSeconds: 3600,
};

export const YOUTUBE_VIPASSANA_BEGINNER_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-vipassana-nguoi-moi-20p',
  videoId: '3IEX8PhLmnI',
  watchUrl: 'https://youtu.be/3IEX8PhLmnI',
  embedUrl: 'https://www.youtube-nocookie.com/embed/3IEX8PhLmnI?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🪷 Vipassana · 20 phút',
  badgeEn: '🪷 Vipassana · 20 min',
  titleVi: 'Thiền Vipassana Cho Người Mới Bắt Đầu — Haven 20 Phút',
  titleEn: 'Guided Vipassana Meditation for Beginners — Haven 20 Min',
  descriptionVi:
    'Giới thiệu dễ hiểu về Thiền Vipassana (Minh Sát), thực hành quán hơi thở tự nhiên (Anapana) và quan sát cảm giác trên thân với tâm bình thản (20 phút).',
  descriptionEn:
    'Beginner-friendly introduction to Vipassana (Insight) meditation: natural breath awareness (Anapana) and observing bodily sensations with equanimity (20 minutes).',
  durationSeconds: 1200,
};

export const YOUTUBE_VIPASSANA_GUIDE_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-huong-dan-thien-vipassana-23p',
  videoId: 'RtBbePWrOvY',
  watchUrl: 'https://youtu.be/RtBbePWrOvY',
  embedUrl: 'https://www.youtube-nocookie.com/embed/RtBbePWrOvY?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🧘 Vipassana thực hành · 23 phút',
  badgeEn: '🧘 Vipassana Practice · 23 min',
  titleVi: 'Hướng Dẫn Thiền Vipassana — Haven 23 Phút',
  titleEn: 'Guided Vipassana Meditation (Daily Practice) — Haven 23 Min',
  descriptionVi:
    'Bài hướng dẫn thực hành Vipassana hàng ngày với Anapana tại cửa mũi, quét cảm giác toàn thân hai chiều, thực hành tâm bình thản và khoảng lặng sâu (23 phút).',
  descriptionEn:
    'Daily guided Vipassana practice: nostril Anapana, two-way full-body sensation sweep, equanimity with discomfort, and extended silent awareness (23 minutes).',
  durationSeconds: 1380,
};

export const YOUTUBE_BREATHING_ANXIETY_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-tho-giam-lo-au-10p',
  videoId: 'pNBOj0hWBT8',
  watchUrl: 'https://youtu.be/pNBOj0hWBT8',
  embedUrl: 'https://www.youtube-nocookie.com/embed/pNBOj0hWBT8?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌬️ Thở giảm lo âu · 10 phút',
  badgeEn: '🌬️ Anxiety Breathing · 10 min',
  titleVi: 'Thở Cắt Cơn Lo Âu & Hoảng Loạn — Haven 10 Phút',
  titleEn: 'Anxiety & Panic Relief Guided Breathing — Haven 10 Min',
  descriptionVi:
    'Hướng dẫn 3 kỹ thuật thở hạ nhịp tim & cắt cơn lo âu nhanh: Thở dài sinh lý (2 nhịp hít – 1 nhịp thở dài), Thở hộp 4-4-4-4 và Thở chậm 4-6 (10 phút).',
  descriptionEn:
    'Guided 3-step breathing to calm panic & anxiety fast: Physiological Sigh, 4-4-4-4 Box Breathing, and 4-6 Paced Breathing (10 minutes).',
  durationSeconds: 635,
};

export const YOUTUBE_BREATHING_DEPRESSION_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-tho-nang-nang-luong-tram-cam-10p',
  videoId: '5GEFZZrouQ8',
  watchUrl: 'https://youtu.be/5GEFZZrouQ8',
  embedUrl: 'https://www.youtube-nocookie.com/embed/5GEFZZrouQ8?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌤️ Thở nâng năng lượng · 10 phút',
  badgeEn: '🌤️ Gentle Uplift Breathing · 10 min',
  titleVi: 'Thở Nâng Năng Lượng Dịu Nhẹ (Trầm Cảm & Mệt Mỏi) — Haven 10 Phút',
  titleEn: 'Gentle Uplifting Breathing for Low Energy & Depression — Haven 10 Min',
  descriptionVi:
    'Tập được cả khi đang nằm hoặc mệt mỏi: Thở mở ngực 4-2-4, Thở cộng hưởng 5-5 cân bằng thần kinh và Thở nâng êm 5-3 (10 phút). Lưu ý: không dùng khi đang hưng cảm.',
  descriptionEn:
    'Gentle even while lying down: 4-2-4 chest-opening, 5-5 coherent breathing, and gentle 5-3 uplift (10 minutes). Note: skip during mania/hypomania.',
  durationSeconds: 600,
  blockedInMania: true,
};

export const YOUTUBE_BREATHING_MANIA_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-tho-ha-nhiet-hung-cam-10p',
  videoId: 'YGWayQA3qu4',
  watchUrl: 'https://youtu.be/YGWayQA3qu4',
  embedUrl: 'https://www.youtube-nocookie.com/embed/YGWayQA3qu4?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌌 Thở hạ nhiệt hưng cảm · 10 phút',
  badgeEn: '🌌 Mania Cool-Down · 10 min',
  titleVi: 'Thở Hạ Nhiệt Hưng Cảm & Dừng Suy Nghĩ Chạy Đua — Haven 10 Phút',
  titleEn: 'Cool-Down Breathing for Mania & Racing Thoughts — Haven 10 Min',
  descriptionVi:
    'Tông tối dịu mắt, không nín thở lâu: Thở làm quen 4-6, Thở kéo dài 4-8 (không nín) và Thở ngân êm 4-7 giúp hạ kích động & chậm lại dòng suy nghĩ (10 phút).',
  descriptionEn:
    'Low-stimulus dark rest guide with no breath-holding: 4-6 settle, 4-8 extended exhale, and 4-7 humming exhale to slow racing thoughts & arousal (10 minutes).',
  durationSeconds: 600,
};

export const YOUTUBE_OVERTHINKING_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-overthinking-20p',
  videoId: 'vKjbhtx_lGU',
  watchUrl: 'https://youtu.be/vKjbhtx_lGU',
  embedUrl: 'https://www.youtube-nocookie.com/embed/vKjbhtx_lGU?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🍃 Overthinking · 20 phút',
  badgeEn: '🍃 Overthinking · 20 min',
  titleVi: 'Thiền Dừng Suy Nghĩ Quá Nhiều (Overthinking) — Haven 20 Phút',
  titleEn: 'Guided Meditation to Stop Overthinking — Haven 20 Min',
  descriptionVi:
    'Tách mình khỏi vòng xoáy nghĩ nhiều bằng kỹ thuật Lá trôi trên dòng suối & Hộp gác âu lo, kèm 6 phút tiếng suối rừng & 432Hz lắng dịu (20 phút).',
  descriptionEn:
    'Step out of overthinking loops with Leaves on a Stream & Worry Box mindfulness, followed by gentle forest brook & 432Hz ambience (20 minutes).',
  durationSeconds: 1200,
};

export const YOUTUBE_SELF_COMPASSION_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-tu-trac-an-15p',
  videoId: 'WBdUiCaSQSk',
  watchUrl: 'https://youtu.be/WBdUiCaSQSk',
  embedUrl: 'https://www.youtube-nocookie.com/embed/WBdUiCaSQSk?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🌸 Tự trắc ẩn · 15 phút',
  badgeEn: '🌸 Self-Compassion · 15 min',
  titleVi: 'Thiền Tự Trắc Ẩn & Buông Tự Trách — Haven 15 Phút',
  titleEn: 'Self-Compassion & Letting Go of Self-Criticism — Haven 15 Min',
  descriptionVi:
    'Dịu dàng với chính mình qua bàn tay ấm áp nâng đỡ và 3 bước Tự Trắc Ẩn (Mindful Self-Compassion), giúp buông bớt giọng nói khắt khe bên trong (15 phút).',
  descriptionEn:
    'Soothing touch and 3-step Mindful Self-Compassion to soften harsh self-criticism and nurture emotional warmth (15 minutes).',
  durationSeconds: 900,
};

export const YOUTUBE_INNER_CHILD_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-chua-lanh-dua-tre-20p',
  videoId: 'aU0ODmntxFk',
  watchUrl: 'https://youtu.be/aU0ODmntxFk',
  embedUrl: 'https://www.youtube-nocookie.com/embed/aU0ODmntxFk?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🏡 Đứa trẻ bên trong · 20 phút',
  badgeEn: '🏡 Inner Child · 20 min',
  titleVi: 'Thiền Chữa Lành Đứa Trẻ Bên Trong — Haven 20 Phút',
  titleEn: 'Inner Child Healing Guided Meditation — Haven 20 Min',
  descriptionVi:
    'Quay về không gian an toàn, lắng nghe và ôm ấp phiên bản nhỏ bé bên trong bằng sự dịu dàng và lời hứa đồng hành của người trưởng thành hôm nay (20 phút).',
  descriptionEn:
    'A safe, trauma-informed guided meditation to meet, listen to, and comfort your inner child with warmth and steady presence (20 minutes).',
  durationSeconds: 1200,
};

export const YOUTUBE_HOOPONOPONO_MEDITATION: YoutubeMeditationVideo = {
  id: 'haven-youtube-thien-hooponopono-dua-tre-22p',
  videoId: '4AdIapy6IC0',
  watchUrl: 'https://youtu.be/4AdIapy6IC0',
  embedUrl: 'https://www.youtube-nocookie.com/embed/4AdIapy6IC0?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '🪷 Ho\'oponopono · 22 phút',
  badgeEn: '🪷 Ho\'oponopono · 22 min',
  titleVi: 'Thiền Ho\'oponopono Chữa Lành Đứa Trẻ Bên Trong — Haven 22 Phút',
  titleEn: 'Ho\'oponopono Inner Child Healing Meditation — Haven 22 Min',
  descriptionVi:
    'Thực hành 4 câu nói chữa lành cổ xưa (Tôi xin lỗi · Làm ơn tha thứ cho tôi · Cảm ơn bạn · Tôi yêu bạn) cùng tiếng suối đêm và tần số 432Hz dịu êm (22 phút).',
  descriptionEn:
    'Gentle Ho\'oponopono practice with four healing phrases for self-forgiveness, gratitude, and inner child warmth over night stream and 432Hz tones (22 minutes).',
  durationSeconds: 1320,
};

export const YOUTUBE_SHORT_BREATH_478: YoutubeMeditationVideo = {
  id: 'haven-short-tho-4-7-8',
  videoId: 'GXcCZGO4YQ4',
  watchUrl: 'https://youtube.com/shorts/GXcCZGO4YQ4',
  embedUrl: 'https://www.youtube-nocookie.com/embed/GXcCZGO4YQ4?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở nhanh 4-7-8 · 50s',
  badgeEn: '⚡ Quick 4-7-8 · 50s',
  titleVi: 'Thở Nhanh 4-7-8 (50 Giây) — Giảm Lo Âu & Dễ Ngủ',
  titleEn: 'Quick 4-7-8 Breathing (50s) — Calm Anxiety & Sleep',
  descriptionVi:
    'Vòng thở đếm giây trực quan 4s Hít · 7s Giữ · 8s Thở kèm chuông chuyển pha êm dịu (YouTube Short 50 giây).',
  descriptionEn:
    'Visual countdown breathing circle 4s Inhale · 7s Hold · 8s Exhale with soft transition chimes (50s Short).',
  durationSeconds: 50,
};

export const YOUTUBE_SHORT_BREATH_BOX: YoutubeMeditationVideo = {
  id: 'haven-short-tho-hop-4-4-4-4',
  videoId: 'FJNKxe8HKWE',
  watchUrl: 'https://youtube.com/shorts/FJNKxe8HKWE',
  embedUrl: 'https://www.youtube-nocookie.com/embed/FJNKxe8HKWE?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở hộp 4-4-4-4 · 44s',
  badgeEn: '⚡ Box Breathing · 44s',
  titleVi: 'Thở Hộp 4-4-4-4 (44 Giây) — Bình Tĩnh & Ổn Định Nhịp Tim',
  titleEn: 'Quick Box Breathing 4-4-4-4 (44s) — Steady & Focus',
  descriptionVi:
    'Vòng thở hộp 4s Hít · 4s Giữ · 4s Thở · 4s Nghỉ giúp lấy lại bình tĩnh và tập trung nhanh (YouTube Short 44 giây).',
  descriptionEn:
    '4-4-4-4 visual box breathing to stabilize heart rate and regain calm focus fast (44s Short).',
  durationSeconds: 44,
};

export const YOUTUBE_SHORT_BREATH_46: YoutubeMeditationVideo = {
  id: 'haven-short-tho-cham-4-6',
  videoId: 'pgkdZ3bMceE',
  watchUrl: 'https://youtube.com/shorts/pgkdZ3bMceE',
  embedUrl: 'https://www.youtube-nocookie.com/embed/pgkdZ3bMceE?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở chậm 4-6 · 52s',
  badgeEn: '⚡ Paced 4-6 · 52s',
  titleVi: 'Thở Chậm 4-6 (52 Giây) — Hạ Lo Âu Tức Thì, Không Nín Thở',
  titleEn: 'Quick Paced 4-6 Breathing (52s) — Instant Calm',
  descriptionVi:
    '4 vòng thở chậm 4s Hít · 6s Thở ra không nín thở, an toàn và làm dịu nhịp tim ngay lập tức (YouTube Short 52 giây).',
  descriptionEn:
    '4 cycles of 4s inhale / 6s exhale with no breath-holding for immediate vagal calm (52s Short).',
  durationSeconds: 52,
};

export const YOUTUBE_SHORT_BREATH_SIGH: YoutubeMeditationVideo = {
  id: 'haven-short-tho-dai-sinh-ly',
  videoId: 'efOCDJrXh1g',
  watchUrl: 'https://youtube.com/shorts/efOCDJrXh1g',
  embedUrl: 'https://www.youtube-nocookie.com/embed/efOCDJrXh1g?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở dài sinh lý · 49s',
  badgeEn: '⚡ Physiological Sigh · 49s',
  titleVi: 'Thở Dài Sinh Lý 2-1-6 (49 Giây) — Cắt Cơn Hồi Hộp Nhanh Nhất',
  titleEn: 'Quick Physiological Sigh 2-1-6 (49s) — Fast Panic Relief',
  descriptionVi:
    'Kỹ thuật thở 2 nhịp hít mũi + 1 nhịp thở phào dài (Stanford) giúp cắt cơn lo âu & tức ngực cực nhanh (YouTube Short 49 giây).',
  descriptionEn:
    'Double nasal inhale + long sighing exhale (Stanford protocol) to drop acute stress fast (49s Short).',
  durationSeconds: 49,
};

export const YOUTUBE_SHORT_BREATH_48: YoutubeMeditationVideo = {
  id: 'haven-short-tho-ha-nhiet-4-8',
  videoId: 'lDMPtl7dm4o',
  watchUrl: 'https://youtube.com/shorts/lDMPtl7dm4o',
  embedUrl: 'https://www.youtube-nocookie.com/embed/lDMPtl7dm4o?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở hạ nhiệt 4-8 · 48s',
  badgeEn: '⚡ Cool-Down 4-8 · 48s',
  titleVi: 'Thở Hạ Nhiệt 4-8 (48 Giây) — Dừng Suy Nghĩ Chạy Đua, Không Nín Thở',
  titleEn: 'Quick 4-8 Cool-Down Breathing (48s) — Slow Racing Thoughts',
  descriptionVi:
    '3 vòng thở kéo dài 4s Hít · 8s Thở ra chậm không nín thở giúp hạ kích động & giảm bực bội nhanh (YouTube Short 48 giây).',
  descriptionEn:
    '3 cycles of 4s inhale / 8s slow exhale with no breath-holding to ease agitation & racing thoughts (48s Short).',
  durationSeconds: 48,
};

export const YOUTUBE_SHORT_BREATH_55: YoutubeMeditationVideo = {
  id: 'haven-short-tho-cong-huong-5-5',
  videoId: 'TZm08nlyZBQ',
  watchUrl: 'https://youtube.com/shorts/TZm08nlyZBQ',
  embedUrl: 'https://www.youtube-nocookie.com/embed/TZm08nlyZBQ?rel=0&modestbranding=1',
  channelName: 'An Nhiên',
  channelUrl: 'https://www.youtube.com/@AnNhi%C3%AAn-t2r',
  badgeVi: '⚡ Thở cộng hưởng 5-5 · 52s',
  badgeEn: '⚡ Coherent 5-5 · 52s',
  titleVi: 'Thở Cộng Hưởng 5-5 (52 Giây) — Cân Bằng Nhịp Tim & Tỉnh Táo Dịu Nhẹ',
  titleEn: 'Quick 5-5 Coherent Breathing (52s) — Heart-Rate Balance',
  descriptionVi:
    '4 vòng thở cộng hưởng đều 5s Hít · 5s Thở tối ưu HRV và nhẹ nhàng lấy lại năng lượng (YouTube Short 52 giây).',
  descriptionEn:
    '4 smooth cycles of 5s inhale / 5s exhale to support HRV balance and gentle alertness (52s Short).',
  durationSeconds: 52,
};

export const YOUTUBE_MEDITATION_VIDEOS: readonly YoutubeMeditationVideo[] = [
  YOUTUBE_SLEEP_MEDITATION,
  YOUTUBE_MIDNIGHT_WAKE_MEDITATION,
  YOUTUBE_MORNING_MEDITATION,
  YOUTUBE_MINDFULNESS_MEDITATION,
  YOUTUBE_OVERTHINKING_MEDITATION,
  YOUTUBE_SELF_COMPASSION_MEDITATION,
  YOUTUBE_INNER_CHILD_MEDITATION,
  YOUTUBE_HOOPONOPONO_MEDITATION,
  YOUTUBE_VIPASSANA_BEGINNER_MEDITATION,
  YOUTUBE_VIPASSANA_GUIDE_MEDITATION,
  YOUTUBE_BREATHING_ANXIETY_MEDITATION,
  YOUTUBE_BREATHING_DEPRESSION_MEDITATION,
  YOUTUBE_BREATHING_MANIA_MEDITATION,
  YOUTUBE_SHORT_BREATH_478,
  YOUTUBE_SHORT_BREATH_BOX,
  YOUTUBE_SHORT_BREATH_46,
  YOUTUBE_SHORT_BREATH_SIGH,
  YOUTUBE_SHORT_BREATH_48,
  YOUTUBE_SHORT_BREATH_55,
];

export function getVisibleYoutubeMeditationVideos(
  isLowStimulusMania: boolean,
): readonly YoutubeMeditationVideo[] {
  if (!isLowStimulusMania) return YOUTUBE_MEDITATION_VIDEOS;
  return YOUTUBE_MEDITATION_VIDEOS.filter((v) => !v.blockedInMania);
}

export interface StudioMeditationTrack {
  readonly id: string;
  readonly trackNumber: number;
  readonly titleVi: string;
  readonly voiceNameVi: string;
  readonly voiceStyleBadgeVi: string;
  readonly descriptionVi: string;
  readonly titleEn: string;
  readonly voiceNameEn: string;
  readonly voiceStyleBadgeEn: string;
  readonly descriptionEn: string;
  readonly durationSeconds: number;
  readonly audioUrl: string;
}

export const STUDIO_MEDITATION_TRACKS: readonly StudioMeditationTrack[] = [
  {
    id: 'voice-1-suoi-mat',
    trackNumber: 1,
    titleVi: 'Bài 1: Thiền Buông Thư Bên Dòng Suối Mát',
    voiceNameVi: 'Giọng Nam Trầm Ấm (DgNguyen)',
    voiceStyleBadgeVi: 'Nam · Miền Bắc · Trầm ấm',
    descriptionVi:
      'Hãy nằm xuống để cơ thể được nâng niu bởi đất mẹ dịu dàng, thả lỏng từng nhịp thở cho mọi lo lắng tan dần.',
    titleEn: 'Track 1: Relaxation Meditation by the Cool Stream',
    voiceNameEn: 'Warm low male voice (DgNguyen)',
    voiceStyleBadgeEn: 'Male · Northern Vietnamese · Warm',
    descriptionEn:
      'Lie down and let the ground hold your body gently; soften each breath so your worries fade little by little.',
    durationSeconds: 264, // 04:24
    audioUrl: '/audio/meditation/voice_1_suoi_mat_nam_tram.mp3',
  },
  {
    id: 'voice-2-haven-got-rua',
    trackNumber: 2,
    titleVi: 'Bài 2: Thiền Buông Thư Cùng Haven — Gột Rửa Phiền Lo',
    voiceNameVi: 'Giọng Nữ Dịu Ấm (Vita)',
    voiceStyleBadgeVi: 'Nữ · Dịu dàng · Ấm áp',
    descriptionVi:
      'Thiết kế dành riêng cho bạn để gột rửa mọi phiền lo và vỗ về tâm trí sau một ngày dài vất vả.',
    titleEn: 'Track 2: Relaxation Meditation with Haven — Washing Worries Away',
    voiceNameEn: 'Gentle warm female voice (Vita)',
    voiceStyleBadgeEn: 'Female · Gentle · Warm',
    descriptionEn:
      'Made to wash away your worries and soothe your mind after a long, hard day.',
    durationSeconds: 359, // 05:59
    audioUrl: '/audio/meditation/voice_2_haven_got_rua_phien_lo_nu_am.mp3',
  },
  {
    id: 'voice-3-giac-ngu-sau',
    trackNumber: 3,
    titleVi: 'Bài 3: Thiền Buông Thư Giấc Ngủ Sâu — Ôm Trọn Bình Yên',
    voiceNameVi: 'Giọng Nam Trầm Sâu (DgNguyen)',
    voiceStyleBadgeVi: 'Nam · Miền Bắc · Trầm sâu',
    descriptionVi:
      'Thả lỏng toàn thân trên chiếc giường êm ái, dẫn dắt nhịp chậm rãi giúp bạn dễ dàng chìm vào giấc ngủ sâu.',
    titleEn: 'Track 3: Deep Sleep Relaxation Meditation — Held in Peace',
    voiceNameEn: 'Deep male voice (DgNguyen)',
    voiceStyleBadgeEn: 'Male · Northern Vietnamese · Deep',
    descriptionEn:
      'Relax your whole body on a soft bed; the slow pace helps you drift easily into deep sleep.',
    durationSeconds: 363, // 06:03
    audioUrl: '/audio/meditation/voice_3_giac_ngu_sau_nam_tram_sau.mp3',
  },
];

export const SLEEP_MEDITATION_SCRIPTS: readonly SleepMeditationScript[] = [SCRIPT_1_BROOK_432HZ];

export function flattenMeditationCues(script: SleepMeditationScript): MeditationCue[] {
  return script.parts.flatMap((p) => [...p.cues]);
}

export function computeScriptPauseTotalSeconds(script: SleepMeditationScript): number {
  return flattenMeditationCues(script).reduce((acc, c) => acc + c.pauseAfterSeconds, 0);
}

export function formatMeditationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * 100% Offline Web Audio API Engine for Sleep Meditation:
 * Layer 1: Forest Brook / Flowing Stream (pink/brown noise + dual modulated bandpass filters)
 * Layer 2: 432Hz Harmonic Drone (432Hz sine + 216Hz sub-octave + subtle 648Hz fifth + breathing LFO)
 */
export class SleepMeditationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private brookGain: GainNode | null = null;
  private freq432Gain: GainNode | null = null;
  private brookSource: AudioBufferSourceNode | null = null;
  private osc432: OscillatorNode | null = null;
  private osc216: OscillatorNode | null = null;
  private osc648: OscillatorNode | null = null;
  private lfoWater: OscillatorNode | null = null;
  private lfoBreath: OscillatorNode | null = null;
  private playing = false;
  private brookVolume = 0.45;
  private freq432Volume = 0.30;

  public start(options?: {
    brookVolume?: number;
    freq432Volume?: number;
  }): { started: boolean; mode: 'web-audio-api' | 'headless-simulated' } {
    if (options?.brookVolume !== undefined) {
      this.brookVolume = Math.max(0, Math.min(1, options.brookVolume));
    }
    if (options?.freq432Volume !== undefined) {
      this.freq432Volume = Math.max(0, Math.min(1, options.freq432Volume));
    }

    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      this.playing = true;
      return { started: true, mode: 'headless-simulated' };
    }

    if (this.playing) {
      return { started: true, mode: 'web-audio-api' };
    }

    try {
      if (!this.ctx) {
        this.ctx = new window.AudioContext();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.85, now + 2.5);
      this.masterGain.connect(ctx.destination);

      // --- LAYER 1: Synthesized Forest Brook (Tiếng suối chảy róc rách) ---
      const bufferSeconds = 6;
      const bufferLength = ctx.sampleRate * bufferSeconds;
      const noiseBuffer = ctx.createBuffer(2, bufferLength, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const output = noiseBuffer.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferLength; i++) {
          const white = Math.random() * 2 - 1;
          // Paul Kellet's pink noise filter for warm organic water texture
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        }
      }

      this.brookSource = ctx.createBufferSource();
      this.brookSource.buffer = noiseBuffer;
      this.brookSource.loop = true;

      const brookBandpass = ctx.createBiquadFilter();
      brookBandpass.type = 'bandpass';
      brookBandpass.frequency.setValueAtTime(640, now);
      brookBandpass.Q.setValueAtTime(0.6, now);

      const brookLowpass = ctx.createBiquadFilter();
      brookLowpass.type = 'lowpass';
      brookLowpass.frequency.setValueAtTime(1400, now);

      // Slow organic trickle modulation on brook filter
      this.lfoWater = ctx.createOscillator();
      this.lfoWater.type = 'sine';
      this.lfoWater.frequency.setValueAtTime(0.16, now);
      const lfoWaterDepth = ctx.createGain();
      lfoWaterDepth.gain.setValueAtTime(200, now);
      this.lfoWater.connect(lfoWaterDepth);
      lfoWaterDepth.connect(brookBandpass.frequency);

      this.brookGain = ctx.createGain();
      this.brookGain.gain.setValueAtTime(this.brookVolume * 0.80, now);

      this.brookSource.connect(brookBandpass);
      brookBandpass.connect(brookLowpass);
      brookLowpass.connect(this.brookGain);
      this.brookGain.connect(this.masterGain);

      this.brookSource.start(now);
      this.lfoWater.start(now);

      // --- LAYER 2: Warm, Soft 432Hz Harmonic Undertone (default 30%, lowpass 520Hz, zero piercing overtone) ---
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(520, now);

      this.freq432Gain = ctx.createGain();
      this.freq432Gain.gain.setValueAtTime(this.freq432Volume * 0.045, now);

      this.lfoBreath = ctx.createOscillator();
      this.lfoBreath.type = 'sine';
      this.lfoBreath.frequency.setValueAtTime(0.08, now);
      const lfoBreathDepth = ctx.createGain();
      lfoBreathDepth.gain.setValueAtTime(0.008, now);
      this.lfoBreath.connect(lfoBreathDepth);
      lfoBreathDepth.connect(this.freq432Gain.gain);

      this.osc432 = ctx.createOscillator();
      this.osc432.type = 'sine';
      this.osc432.frequency.setValueAtTime(432, now);
      const main432Gain = ctx.createGain();
      main432Gain.gain.setValueAtTime(0.62, now);

      this.osc216 = ctx.createOscillator();
      this.osc216.type = 'sine';
      this.osc216.frequency.setValueAtTime(216, now);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.75, now);

      this.osc648 = null;

      this.osc432.connect(main432Gain);
      main432Gain.connect(padFilter);
      this.osc216.connect(subGain);
      subGain.connect(padFilter);

      padFilter.connect(this.freq432Gain);
      this.freq432Gain.connect(this.masterGain);

      this.osc432.start(now);
      this.osc216.start(now);
      this.lfoBreath.start(now);

      this.playing = true;
      return { started: true, mode: 'web-audio-api' };
    } catch {
      this.playing = true;
      return { started: true, mode: 'headless-simulated' };
    }
  }

  public setBrookVolume(volume: number): void {
    this.brookVolume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.brookGain) {
      this.brookGain.gain.setTargetAtTime(this.brookVolume * 0.80, this.ctx.currentTime, 0.15);
    }
  }

  public setFreq432Volume(volume: number): void {
    this.freq432Volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.freq432Gain) {
      this.freq432Gain.gain.setTargetAtTime(this.freq432Volume * 0.045, this.ctx.currentTime, 0.15);
    }
  }

  public stop(fadeOutSeconds = 1.2): void {
    this.playing = false;
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, now, Math.max(0.1, fadeOutSeconds / 4));
      }
      const toStop = [
        this.brookSource,
        this.osc432,
        this.osc216,
        this.osc648,
        this.lfoWater,
        this.lfoBreath,
      ];
      this.brookSource = null;
      this.osc432 = null;
      this.osc216 = null;
      this.osc648 = null;
      this.lfoWater = null;
      this.lfoBreath = null;

      setTimeout(() => {
        for (const node of toStop) {
          try {
            node?.stop();
            node?.disconnect();
          } catch {
            // ignore cleanup errors
          }
        }
      }, Math.round(fadeOutSeconds * 1000) + 150);
    } catch {
      // ignore
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}
