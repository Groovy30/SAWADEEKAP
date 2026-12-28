import { NextResponse } from "next/server";

const SHARED_GUYS_PASSWORD = process.env.GUYS_PASSWORD || "sawadeekap";

const SECRETS = {
  ara: {
    password: process.env.ARA_PASSWORD || "Empathy",
    type: "girl",
    content: {
      greeting: "Dear Charo,",
      date: "December 2026",
      letter: [
        "potaena pano ba to, once upon a time happy time. ayon thank you for the years of friendship kahit ngayon lang tayo nag ka close HADHAWHDA, de pero kidding aside im glad na nakilala and nakaclose kita more years to come pa sana.",
        "Sana naman noh mag tuloy tuloy gym kana oh, jk. tulad nga ng sabi ko di naman ako nag hihigpit sa pag coach sainyo kasi gusto ko parin mas lamang yung enjoyment. ayon and mukhang sa irl din naman naapply mo siya HAHAHA.",
        "wag mo rin sana kakalimutan na im here for you guys, if nammroblema or may urgency talaga legit im one call away no questions asked pa yan. hopefully din mabigyan ko kayo ng inspiration to do more din, yung di lang sa reels na sinesend ko pero yung not giving up din, kasi i want you guys to be the same, bumagsak man, mag rock bottom man o sa ilalim pa non, lagi parin babangon.",
        "i bilib in you guys more than sa nakikita niyo sa sarili niyo. ako unang papalakpak sainyo pag umangat kayo. yon lang aym labyu guys, salamat sa lahatski",
        '"Romans 8:18— "the sufferings of this present time are not worth comparing with the glory that is to be revealed to us."',
        "(oo may favorite bible verse ako)",
      ],
      closing: "Labyu guys,",
      signature: "Dylan ♡",
    },
  },
  nina: {
    password: process.env.NINA_PASSWORD || "Flick",
    type: "girl",
    content: {
      greeting: "Dear Charo,",
      date: "December 2026",
      letter: [
        "okay ikaw naman, tapos na kay ara HDHADHAHDA. first of all at una sa lahat, ayon ang pamagat. jk. mag isang taon na tayo friends kaya dapat magpakain ka ah. HHAHAH de pero im grateful na nakilala and naging tropa ka, nag ka twist sayo ang grupo kasi puro kami lalaki kaya naging prinsesa ka, tas yon nadagdag pa si ara diba.",
        "always remember na you will always have me, i know na di ka nagsasabi or nag vevent ng problems mo kung kanino pero atleast maisip mo lang na meron mga tao na here for you, di lang ako pero sila ry din.",
        "ikaw rin sana maramdaman mo or maiparamdam ko din sainyo yung motivational things na shinesher ko, not only lang sa reels pero irl talaga. yung kahit ilang beses bumagsak babangon padin. ako nga kaya ko what more pa kaya kayo.",
        "i see something in you guys na di niyo nakikita sa sarili niyo. ill cheer the loudest pag nasa taas na kayo. trust the process lang. yon lang aym labyu guys, salamat sa lahatski",
        '"Romans 8:18— "the sufferings of this present time are not worth comparing with the glory that is to be revealed to us."',
        "(oo may favorite bible verse ako)",
      ],
      closing: "Labyu guys,",
      signature: "Dylan ♡",
    },
  },
  aubert: { password: SHARED_GUYS_PASSWORD, type: "guy", content: {} },
  brylle: { password: SHARED_GUYS_PASSWORD, type: "guy", content: {} },
  gab: { password: SHARED_GUYS_PASSWORD, type: "guy", content: {} },
  kevin: { password: SHARED_GUYS_PASSWORD, type: "guy", content: {} },
  ryan: { password: SHARED_GUYS_PASSWORD, type: "guy", content: {} },
};

export async function POST(request) {
  try {
    const { id, password } = await request.json();
    const entry = SECRETS[id];

    if (!entry) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 }
      );
    }

    if ((password || "").trim() !== entry.password) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      type: entry.type,
      content: entry.content,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}