// Con los nombres y las frases de la app y de su ficha en japonés: «スクリーン セーバー», «月〜金» y no «平日»…
export default {
  nombre: '日本語',
  titulo: 'n00n：Android用の時計ウィジェットと目覚ましアラーム',
  descripcion:
    '自分好みに作れるホーム画面の時計と、音だけでなく光でも知らせるアラーム。無料で、広告もありません。',
  saltar: '本文へスキップ',
  idioma: '言語',
  // El \u200b es por dónde se puede partir: sin él, cortaría por mitad de una palabra.
  lema: '自分好みの時計。光でも知らせる\u200bアラーム。',
  entrada:
    'ホーム画面に、1マスから画面いっぱいまで、好きな大きさで置けます。アラームが近づくと、ひと目でわかります。',
  pronto: 'Google Playで近日公開',
  requisitos: '無料、広告なし。Android 12以降が必要です。',
  mosaico: '現在の時刻を表示する、大きさの違うn00nの時計。デジタルとアナログ。',
  prueba: {
    titulo: '大きさは思いのまま',
    texto:
      '角をドラッグしてみてください。実際のホーム画面と同じように、時刻、日付、次のアラームのレイアウトが自動で変わります。',
    tirador: 'サイズを変更',
    ayuda: 'キーボードでは矢印キーを使います。',
    tamano: 'サイズ',
    diseno: 'デザイン',
    nota: 'まずは12種類のデザインから。アプリでは、フォント、文字盤、色、形、表示する内容をすべて変更できます。',
  },
  disenos: {
    n00n: '正午', esfera: '文字盤', rayo: '稲妻', martes: '火曜日', fondo: '壁紙の色', papel: 'ペーパー',
    numeros: '数字', aire: 'エアー', lumbre: 'ともしび', consola: 'ターミナル', puntos: 'ドット', carta: 'はがき',
  },
  alarmas: {
    titulo: 'アラームは、鳴る前から始まる',
    texto: '{hora}にセットしたアラームは、こう知らせます。',
    aviso: {
      titulo: '早めにお知らせ',
      texto: 'カウントダウン付きの通知が届きます。振動しますが、音は鳴りません。通知から、今日のアラームだけをスキップすることもできます。',
    },
    falta: {
      titulo: '時計がアラームの色に',
      texto: 'ウィジェットがアラームの色で縁取られ、カウントダウンが表示されます。アナログ時計では、アラームまでの残り時間が円弧で示されます。',
    },
    suena: {
      titulo: 'そして、光る',
      texto: 'ウィジェットが点滅し、画面いっぱいにアラームの色が広がります。画面がロックされていても同じです。音、バイブレーション、ライトは個別に選べます。',
    },
    proxima: '次のアラーム：{hora}',
    ejemplo: 'ジム',
    saltar: '今回はスキップ',
    posponer: 'スヌーズ（9分）',
    parar: '停止',
  },
  escalones: {
    titulo: '電車の中や図書館では、段階的に',
    texto: '最初は光だけで知らせるので、音が鳴る前に止められます。止めなければ振動し、最後に音が鳴ります。間隔は10秒、20秒、30秒から選べます。',
    ve: '光', vibra: '振動', suena: '音',
  },
  amanecer: {
    titulo: '日の出は、1分前から',
    texto: 'アラームの1分前から、画面が少しずつ明るくなります。アラームごとにオンにできます。スマートフォンを使っているときは表示されません。',
  },
  ademas: {
    titulo: 'そのほかの機能',
    temporizador: { titulo: 'タイマー', texto: '「5分」をタップするだけで始まります。残り時間はウィジェットにも表示されます。' },
    recordatorios: { titulo: 'リマインダー', texto: '犬の散歩や植物の水やりなど、繰り返しの用事に。数時間ごと、または決まった時刻に知らせます。' },
    lista: { titulo: 'アラームのウィジェット', texto: 'アプリを開かずに、オンとオフの切り替えや1回だけのスキップができます。' },
    salva: { titulo: 'スクリーン セーバー', texto: '充電中に時計を全画面で表示します。枕元に置いて眠るときは、明るさを最小にできます。' },
  },
  ejemplos: { recordatorio: '犬の散歩', cada: '8時間ごと', hecho: '完了', trabajo: '月〜金', finde: '土日', saltar: 'スキップ' },
  privacidad: {
    titulo: 'インターネットに接続しません',
    texto: 'n00nには、アカウントも広告もアクセス解析もありません。データを収集することもありません。このウェブサイトも同じです。',
    enlace: 'プライバシー ポリシーを読む',
  },
  pie: {
    sanitario: 'n00nは医療機器ではありません。リマインダーは、医師や薬剤師の指示に代わるものではありません。',
    marcas: 'AndroidおよびGoogle Playは、Google LLCの商標です。',
    contacto: 'お問い合わせ',
    politica: 'プライバシー',
  },
};
