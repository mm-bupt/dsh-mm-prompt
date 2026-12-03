/**
 * Client half: one prompt picker shared by two entry points — the bookmark
 * button at the right of the composer and the client-owned `/prompt` command.
 * Both open the command popupSelect shell, so the focused search field, grouped
 * rows, arrow-key highlight, Enter/Tab acceptance, and Escape return are
 * identical whichever way the picker was opened.
 *
 * It also contributes the Settings page (Settings → Built-in plugins →
 * dsh-mm-prompt), which edits the same list through the shared settings form.
 * The picker reads this plugin's volatile prompt list through the existing
 * `settings.describe` Remote namespace; no extra endpoint is registered.
 *
 * UI copy is localized for every language the Client locale service ships
 * (zh, en, ja, es, fr, de, ru, pt) and follows the language chosen in
 * Settings → General — the components subscribe to the locale snapshot, so a
 * switch re-renders the button, the picker, and the Settings page in place.
 */
window.__ModuleLoader__.load({
  id: 'dsh-mm-prompt',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Loader entry id and settings namespace of the Host row. */
    const ENTRY_ID = 'dsh-mm-prompt'
    const NS = 'promptLibrary'

    const EN = {
      tooltip: 'Insert a saved prompt',
      search: 'Search prompts',
      workspaceGroup: 'This workspace',
      globalGroup: 'Global',
      empty: 'No prompts saved yet.',
      noResults: 'No matching prompt.',
      commandLabel: 'Prompts',
      commandDescription: 'Insert a saved prompt',
      stale: 'This prompt is no longer loaded; open the picker again.',
      sessionGone: 'This conversation is no longer open.',
      pageTitle: 'Prompts',
      pageHint: 'These prompts appear in the composer /prompt picker and the bookmark button. Changes take effect the next time the picker opens. Prompts are stored in plain text in the profile configuration; do not store secrets.',
      add: 'New prompt',
      searchPlaceholder: 'Search title or body',
      insertionLabel: 'Insert at',
      insertionCursor: 'Cursor position',
      insertionStart: 'Start of the composer',
      insertionEnd: 'End of the composer',
      insertionHint: 'Where this prompt lands in the composer. The default is the cursor position.',
      insertBlocked: 'The composer did not accept the prompt; try again.',
      workspacePrompts: 'Workspace prompts',
      globalPrompts: 'Global prompts',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Delete this prompt?',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      titleLabel: 'Title',
      textLabel: 'Prompt body',
      scopeLabel: 'Scope',
      scopeWorkspace: 'Workspace',
      workspaceLabel: 'Workspace',
      workspacePlaceholder: 'Choose a workspace',
      noWorkspaces: 'No workspace is registered yet, so workspace prompts cannot be saved.',
      loadingWorkspaces: 'Loading workspaces…',
      workspacesUnavailable: 'Workspaces could not be loaded.',
      workspaceMissing: 'This workspace is no longer registered. Choose another one.',
      workspaceOrphan: 'workspace not registered',
      loadingConfig: 'Loading configuration…',
      unavailable: 'Configuration is unavailable.',
      readOnly: 'Configuration is read-only.',
      errTitle: 'A title is required.',
      errTitleLength: 'The title must be at most 120 characters.',
      errText: 'The prompt body is required.',
      errTextLength: 'The prompt body must be at most 8000 characters.',
      errWorkspace: 'Choose a workspace for a workspace prompt.',
      errDuplicate: 'A prompt with this title already exists in that scope and workspace.',
      errConflict: 'This prompt changed or was deleted elsewhere. Reopen it.',
      errLimit: 'At most 100 prompts can be saved.',
      errSave: 'Not saved — the configuration changed or was refused. Review the values and try again.',
      retry: 'Retry',
      actionOpenConfig: 'Open prompt settings',
      actionOpenConfigHint: 'Opens the prompt management panel directly.',
      actionInsertPickerHint: 'Opens the same picker as the /prompt command.',
      actionPreset: 'Insert preset prompt {n}',
      actionPresetHint: 'The {n}th prompt of the picker — workspace prompts first, then global; nothing happens when it does not exist.',
      actionOptimizeHint: 'Optimizes the composer draft with the session model — the same rewrite as the optimize button.',
      overlayHint: 'Esc to close',
      close: 'Close',
      optimizeTooltip: 'Optimize the current prompt',
      optimizeWorking: 'Optimizing…',
      optimizeFailed: 'Prompt optimization failed.',
      optimizeStale: 'The draft changed while optimizing, so the optimized text was not applied.',
      featuresTitle: 'Features',
      featureInsertLabel: 'Insert prompt',
      featureInsertHint: 'Show the bookmark button at the right of the composer and offer the /prompt command. When off, both are hidden.',
      featureOptimizeLabel: 'Prompt optimization',
      featureOptimizeHint: 'Show the optimize button at the left of the bookmark button. Clicking it rewrites the current draft with the session model: less colloquial wording, a clearer task.',
    }

    const ZH = {
      tooltip: '插入已保存的提示词',
      search: '搜索提示词',
      workspaceGroup: '当前工作区',
      globalGroup: '全局',
      empty: '还没有保存提示词。',
      noResults: '没有匹配的提示词。',
      commandLabel: '提示词',
      commandDescription: '插入已保存的提示词',
      stale: '这条提示词已不再加载，请重新打开选择。',
      sessionGone: '当前对话已关闭。',
      pageTitle: '提示词',
      pageHint: '这里的提示词会出现在输入框的 /prompt 选择器和书签按钮中，修改后下次打开选择器时生效。提示词以明文保存在配置档中，请勿存放密钥。',
      add: '新增提示词',
      searchPlaceholder: '搜索标题或正文',
      insertionLabel: '插入位置',
      insertionCursor: '光标位置',
      insertionStart: '输入区开头',
      insertionEnd: '输入区末尾',
      insertionHint: '这条提示词被选中时落在输入框的哪个位置，默认为光标当前位置。',
      insertBlocked: '输入框没有接受这段提示词，请重试。',
      workspacePrompts: '工作区提示词',
      globalPrompts: '全局提示词',
      edit: '编辑',
      delete: '删除',
      confirmDelete: '删除这条提示词？',
      cancel: '取消',
      save: '保存',
      saving: '保存中…',
      titleLabel: '标题',
      textLabel: '正文',
      scopeLabel: '作用域',
      scopeWorkspace: '工作区',
      workspaceLabel: '工作区',
      workspacePlaceholder: '选择工作区',
      noWorkspaces: '还没有注册工作区，暂时无法保存工作区提示词。',
      loadingWorkspaces: '正在读取工作区…',
      workspacesUnavailable: '无法读取工作区。',
      workspaceMissing: '该工作区已不存在，请重新选择。',
      workspaceOrphan: '工作区未注册',
      loadingConfig: '正在读取配置…',
      unavailable: '配置暂不可用。',
      readOnly: '当前配置为只读。',
      errTitle: '请填写标题。',
      errTitleLength: '标题最多 120 个字符。',
      errText: '请填写正文。',
      errTextLength: '正文最多 8000 个字符。',
      errWorkspace: '工作区提示词需要选择一个工作区。',
      errDuplicate: '该作用域和工作区下已有同名提示词。',
      errConflict: '这条提示词已被其他窗口修改或删除，请重新打开编辑。',
      errLimit: '最多保存 100 条提示词。',
      errSave: '未保存——配置已被修改或被拒绝，请检查后重试。',
      retry: '重试',
      actionOpenConfig: '打开提示词配置',
      actionOpenConfigHint: '直接打开提示词管理面板。',
      actionInsertPickerHint: '打开与 /prompt 命令相同的选择器。',
      actionPreset: '插入预设提示词 {n}',
      actionPresetHint: '选择器中的第 {n} 条提示词（先工作区后全局）；不存在时无操作。',
      actionOptimizeHint: '用当前会话模型优化输入框草稿，与优化按钮效果相同。',
      overlayHint: '按 Esc 关闭',
      close: '关闭',
      optimizeTooltip: '优化当前提示词',
      optimizeWorking: '正在优化…',
      optimizeFailed: '提示词优化失败。',
      optimizeStale: '草稿在优化期间被修改，未应用优化结果。',
      featuresTitle: '功能开关',
      featureInsertLabel: '插入提示词',
      featureInsertHint: '在输入框右侧显示插入提示词按钮，并提供 /prompt 命令；关闭后两者都隐藏。',
      featureOptimizeLabel: '提示词优化',
      featureOptimizeHint: '在插入提示词按钮左侧显示优化按钮，点击后由当前会话模型改写输入框内容：削减口语化描述，明确任务。',
    }

    /**
     * The remaining languages the locale service ships. Lookup walks the active
     * language's fallback chain (every one of these falls back to English per
     * key), so a missing key degrades to English instead of showing the key.
     */
    const JA = {
      tooltip: '保存したプロンプトを挿入',
      search: 'プロンプトを検索',
      workspaceGroup: 'このワークスペース',
      globalGroup: 'グローバル',
      empty: '保存されたプロンプトはまだありません。',
      noResults: '一致するプロンプトがありません。',
      commandLabel: 'プロンプト',
      commandDescription: '保存したプロンプトを挿入',
      stale: 'このプロンプトは読み込まれていません。ピッカーを開き直してください。',
      sessionGone: 'この会話はすでに閉じています。',
      pageTitle: 'プロンプト',
      pageHint: 'ここでのプロンプトは、入力欄の /prompt ピッカーとブックマークボタンに表示されます。変更は次にピッカーを開いたときに反映されます。プロンプトはプロファイル設定に平文で保存されるため、機密情報は保存しないでください。',
      add: '新しいプロンプト',
      searchPlaceholder: 'タイトルまたは本文を検索',
      insertionLabel: '挿入位置',
      insertionCursor: 'カーソル位置',
      insertionStart: '入力欄の先頭',
      insertionEnd: '入力欄の末尾',
      insertionHint: '選択したときにこのプロンプトが入力欄のどこに挿入されるか。既定はカーソル位置です。',
      insertBlocked: '入力欄がプロンプトを受け付けませんでした。もう一度お試しください。',
      workspacePrompts: 'ワークスペースのプロンプト',
      globalPrompts: 'グローバルのプロンプト',
      edit: '編集',
      delete: '削除',
      confirmDelete: 'このプロンプトを削除しますか？',
      cancel: 'キャンセル',
      save: '保存',
      saving: '保存中…',
      titleLabel: 'タイトル',
      textLabel: 'プロンプト本文',
      scopeLabel: 'スコープ',
      scopeWorkspace: 'ワークスペース',
      workspaceLabel: 'ワークスペース',
      workspacePlaceholder: 'ワークスペースを選択',
      noWorkspaces: 'ワークスペースがまだ登録されていないため、ワークスペースのプロンプトは保存できません。',
      loadingWorkspaces: 'ワークスペースを読み込み中…',
      workspacesUnavailable: 'ワークスペースを読み込めませんでした。',
      workspaceMissing: 'このワークスペースは登録されていません。別のものを選択してください。',
      workspaceOrphan: 'ワークスペース未登録',
      loadingConfig: '設定を読み込み中…',
      unavailable: '設定を利用できません。',
      readOnly: '設定は読み取り専用です。',
      errTitle: 'タイトルは必須です。',
      errTitleLength: 'タイトルは最大 120 文字です。',
      errText: 'プロンプト本文は必須です。',
      errTextLength: '本文は最大 8000 文字です。',
      errWorkspace: 'ワークスペースのプロンプトにはワークスペースを選択してください。',
      errDuplicate: '同じスコープとワークスペースに同名のプロンプトが既に存在します。',
      errConflict: 'このプロンプトは他の場所で変更または削除されました。開き直してください。',
      errLimit: '保存できるプロンプトは最大 100 件です。',
      errSave: '保存されませんでした——設定が変更されたか拒否されました。値を確認して再試行してください。',
      retry: '再試行',
      actionOpenConfig: 'プロンプト設定を開く',
      actionOpenConfigHint: 'プロンプト管理パネルを直接開きます。',
      actionInsertPickerHint: '/prompt コマンドと同じピッカーを開きます。',
      actionPreset: 'プリセットプロンプト {n} を挿入',
      actionPresetHint: 'ピッカーの {n} 番目のプロンプト（ワークスペース、次にグローバル）。存在しない場合は何もしません。',
      actionOptimizeHint: 'セッションのモデルで入力欄の下書きを最適化します。最適化ボタンと同じ書き換えです。',
      overlayHint: 'Esc で閉じる',
      close: '閉じる',
      optimizeTooltip: '現在のプロンプトを最適化',
      optimizeWorking: '最適化中…',
      optimizeFailed: 'プロンプトの最適化に失敗しました。',
      optimizeStale: '最適化中に下書きが変更されたため、結果は適用されませんでした。',
      featuresTitle: '機能',
      featureInsertLabel: 'プロンプトを挿入',
      featureInsertHint: '入力欄の右側にブックマークボタンを表示し、/prompt コマンドを有効にします。オフにすると両方とも非表示になります。',
      featureOptimizeLabel: 'プロンプト最適化',
      featureOptimizeHint: 'ブックマークボタンの左に最適化ボタンを表示します。クリックするとセッションのモデルが現在の下書きを書き換え、口語表現を減らしてタスクを明確にします。',
    }

    const ES = {
      tooltip: 'Insertar un prompt guardado',
      search: 'Buscar prompts',
      workspaceGroup: 'Este espacio de trabajo',
      globalGroup: 'Global',
      empty: 'Aún no hay prompts guardados.',
      noResults: 'No hay ningún prompt coincidente.',
      commandLabel: 'Prompts',
      commandDescription: 'Insertar un prompt guardado',
      stale: 'Este prompt ya no está cargado; vuelve a abrir el selector.',
      sessionGone: 'Esta conversación ya no está abierta.',
      pageTitle: 'Prompts',
      pageHint: 'Estos prompts aparecen en el selector /prompt del cuadro de entrada y en el botón de marcador. Los cambios surten efecto la próxima vez que se abra el selector. Los prompts se guardan como texto plano en la configuración del perfil; no guardes secretos.',
      add: 'Nuevo prompt',
      searchPlaceholder: 'Buscar por título o cuerpo',
      insertionLabel: 'Insertar en',
      insertionCursor: 'Posición del cursor',
      insertionStart: 'Inicio del cuadro de entrada',
      insertionEnd: 'Fin del cuadro de entrada',
      insertionHint: 'Dónde se coloca este prompt en el cuadro de entrada. El valor predeterminado es la posición del cursor.',
      insertBlocked: 'El cuadro de entrada no aceptó el prompt; inténtalo de nuevo.',
      workspacePrompts: 'Prompts del espacio de trabajo',
      globalPrompts: 'Prompts globales',
      edit: 'Editar',
      delete: 'Eliminar',
      confirmDelete: '¿Eliminar este prompt?',
      cancel: 'Cancelar',
      save: 'Guardar',
      saving: 'Guardando…',
      titleLabel: 'Título',
      textLabel: 'Cuerpo del prompt',
      scopeLabel: 'Ámbito',
      scopeWorkspace: 'Espacio de trabajo',
      workspaceLabel: 'Espacio de trabajo',
      workspacePlaceholder: 'Elige un espacio de trabajo',
      noWorkspaces: 'Aún no hay espacios de trabajo registrados, por lo que no se pueden guardar prompts de espacio de trabajo.',
      loadingWorkspaces: 'Cargando espacios de trabajo…',
      workspacesUnavailable: 'No se pudieron cargar los espacios de trabajo.',
      workspaceMissing: 'Este espacio de trabajo ya no está registrado. Elige otro.',
      workspaceOrphan: 'espacio de trabajo sin registrar',
      loadingConfig: 'Cargando configuración…',
      unavailable: 'La configuración no está disponible.',
      readOnly: 'La configuración es de solo lectura.',
      errTitle: 'Se requiere un título.',
      errTitleLength: 'El título debe tener como máximo 120 caracteres.',
      errText: 'Se requiere el cuerpo del prompt.',
      errTextLength: 'El cuerpo debe tener como máximo 8000 caracteres.',
      errWorkspace: 'Elige un espacio de trabajo para un prompt de espacio de trabajo.',
      errDuplicate: 'Ya existe un prompt con este título en ese ámbito y espacio de trabajo.',
      errConflict: 'Este prompt cambió o se eliminó en otro lugar. Vuelve a abrirlo.',
      errLimit: 'Se pueden guardar como máximo 100 prompts.',
      errSave: 'No guardado: la configuración cambió o fue rechazada. Revisa los valores e inténtalo de nuevo.',
      retry: 'Reintentar',
      actionOpenConfig: 'Abrir la configuración de prompts',
      actionOpenConfigHint: 'Abre directamente el panel de gestión de prompts.',
      actionInsertPickerHint: 'Abre el mismo selector que el comando /prompt.',
      actionPreset: 'Insertar el prompt predefinido {n}',
      actionPresetHint: 'El prompt número {n} del selector (primero los del espacio de trabajo, luego los globales); no hace nada si no existe.',
      actionOptimizeHint: 'Optimiza el borrador del cuadro de entrada con el modelo de la sesión: la misma reescritura que el botón de optimización.',
      overlayHint: 'Pulse Esc para cerrar',
      close: 'Cerrar',
      optimizeTooltip: 'Optimizar el prompt actual',
      optimizeWorking: 'Optimizando…',
      optimizeFailed: 'La optimización del prompt falló.',
      optimizeStale: 'El borrador cambió durante la optimización; el texto optimizado no se aplicó.',
      featuresTitle: 'Funciones',
      featureInsertLabel: 'Insertar prompt',
      featureInsertHint: 'Muestra el botón de marcador a la derecha del cuadro de entrada y ofrece el comando /prompt. Al desactivarlo, ambos se ocultan.',
      featureOptimizeLabel: 'Optimización de prompts',
      featureOptimizeHint: 'Muestra el botón de optimización a la izquierda del botón de marcador. Al hacer clic, el modelo de la sesión reescribe el borrador actual: menos lenguaje coloquial y una tarea más clara.',
    }

    const FR = {
      tooltip: 'Insérer un prompt enregistré',
      search: 'Rechercher des prompts',
      workspaceGroup: 'Cet espace de travail',
      globalGroup: 'Global',
      empty: 'Aucun prompt enregistré pour le moment.',
      noResults: 'Aucun prompt correspondant.',
      commandLabel: 'Prompts',
      commandDescription: 'Insérer un prompt enregistré',
      stale: 'Ce prompt n’est plus chargé ; rouvrez le sélecteur.',
      sessionGone: 'Cette conversation n’est plus ouverte.',
      pageTitle: 'Prompts',
      pageHint: 'Ces prompts apparaissent dans le sélecteur /prompt de la zone de saisie et dans le bouton marque-page. Les modifications prennent effet à la prochaine ouverture du sélecteur. Les prompts sont stockés en clair dans la configuration du profil ; n’y stockez pas de secrets.',
      add: 'Nouveau prompt',
      searchPlaceholder: 'Rechercher par titre ou contenu',
      insertionLabel: 'Insérer à',
      insertionCursor: 'Position du curseur',
      insertionStart: 'Début de la zone de saisie',
      insertionEnd: 'Fin de la zone de saisie',
      insertionHint: 'Où ce prompt se place dans la zone de saisie. Par défaut, à la position du curseur.',
      insertBlocked: 'La zone de saisie n’a pas accepté le prompt ; réessayez.',
      workspacePrompts: 'Prompts de l’espace de travail',
      globalPrompts: 'Prompts globaux',
      edit: 'Modifier',
      delete: 'Supprimer',
      confirmDelete: 'Supprimer ce prompt ?',
      cancel: 'Annuler',
      save: 'Enregistrer',
      saving: 'Enregistrement…',
      titleLabel: 'Titre',
      textLabel: 'Contenu du prompt',
      scopeLabel: 'Portée',
      scopeWorkspace: 'Espace de travail',
      workspaceLabel: 'Espace de travail',
      workspacePlaceholder: 'Choisir un espace de travail',
      noWorkspaces: 'Aucun espace de travail n’est encore enregistré ; les prompts d’espace de travail ne peuvent pas être enregistrés.',
      loadingWorkspaces: 'Chargement des espaces de travail…',
      workspacesUnavailable: 'Impossible de charger les espaces de travail.',
      workspaceMissing: 'Cet espace de travail n’est plus enregistré. Choisissez-en un autre.',
      workspaceOrphan: 'espace de travail non enregistré',
      loadingConfig: 'Chargement de la configuration…',
      unavailable: 'La configuration est indisponible.',
      readOnly: 'La configuration est en lecture seule.',
      errTitle: 'Un titre est requis.',
      errTitleLength: 'Le titre doit contenir au maximum 120 caractères.',
      errText: 'Le contenu du prompt est requis.',
      errTextLength: 'Le contenu doit contenir au maximum 8000 caractères.',
      errWorkspace: 'Choisissez un espace de travail pour un prompt d’espace de travail.',
      errDuplicate: 'Un prompt avec ce titre existe déjà dans cette portée et cet espace de travail.',
      errConflict: 'Ce prompt a été modifié ou supprimé ailleurs. Rouvrez-le.',
      errLimit: 'Au maximum 100 prompts peuvent être enregistrés.',
      errSave: 'Non enregistré — la configuration a changé ou a été refusée. Vérifiez les valeurs et réessayez.',
      retry: 'Réessayer',
      actionOpenConfig: 'Ouvrir les réglages des prompts',
      actionOpenConfigHint: 'Ouvre directement le panneau de gestion des prompts.',
      actionInsertPickerHint: 'Ouvre le même sélecteur que la commande /prompt.',
      actionPreset: 'Insérer le prompt prédéfini {n}',
      actionPresetHint: 'Le {n}e prompt du sélecteur (espace de travail d’abord, puis global) ; sans effet s’il n’existe pas.',
      actionOptimizeHint: 'Optimise le brouillon de la zone de saisie avec le modèle de la session — la même réécriture que le bouton d’optimisation.',
      overlayHint: 'Appuyez sur Échap pour fermer',
      close: 'Fermer',
      optimizeTooltip: 'Optimiser le prompt actuel',
      optimizeWorking: 'Optimisation…',
      optimizeFailed: 'L’optimisation du prompt a échoué.',
      optimizeStale: 'Le brouillon a changé pendant l’optimisation ; le texte optimisé n’a pas été appliqué.',
      featuresTitle: 'Fonctionnalités',
      featureInsertLabel: 'Insérer un prompt',
      featureInsertHint: 'Affiche le bouton marque-page à droite de la zone de saisie et propose la commande /prompt. Désactivée, les deux sont masqués.',
      featureOptimizeLabel: 'Optimisation de prompt',
      featureOptimizeHint: 'Affiche le bouton d’optimisation à gauche du bouton marque-page. Un clic réécrit le brouillon actuel avec le modèle de la session : moins de formulations familières, une tâche plus claire.',
    }

    const DE = {
      tooltip: 'Gespeicherten Prompt einfügen',
      search: 'Prompts durchsuchen',
      workspaceGroup: 'Dieser Arbeitsbereich',
      globalGroup: 'Global',
      empty: 'Noch keine Prompts gespeichert.',
      noResults: 'Kein passender Prompt.',
      commandLabel: 'Prompts',
      commandDescription: 'Gespeicherten Prompt einfügen',
      stale: 'Dieser Prompt ist nicht mehr geladen; öffne die Auswahl erneut.',
      sessionGone: 'Diese Unterhaltung ist nicht mehr geöffnet.',
      pageTitle: 'Prompts',
      pageHint: 'Diese Prompts erscheinen in der /prompt-Auswahl des Eingabefelds und im Lesezeichen-Button. Änderungen werden beim nächsten Öffnen der Auswahl wirksam. Prompts werden im Klartext in der Profilkonfiguration gespeichert; lege hier keine Geheimnisse ab.',
      add: 'Neuer Prompt',
      searchPlaceholder: 'Titel oder Inhalt durchsuchen',
      insertionLabel: 'Einfügen bei',
      insertionCursor: 'Cursorposition',
      insertionStart: 'Anfang des Eingabefelds',
      insertionEnd: 'Ende des Eingabefelds',
      insertionHint: 'Wo dieser Prompt im Eingabefeld landet. Standard ist die Cursorposition.',
      insertBlocked: 'Das Eingabefeld hat den Prompt nicht angenommen; versuche es erneut.',
      workspacePrompts: 'Arbeitsbereich-Prompts',
      globalPrompts: 'Globale Prompts',
      edit: 'Bearbeiten',
      delete: 'Löschen',
      confirmDelete: 'Diesen Prompt löschen?',
      cancel: 'Abbrechen',
      save: 'Speichern',
      saving: 'Speichern…',
      titleLabel: 'Titel',
      textLabel: 'Prompt-Inhalt',
      scopeLabel: 'Geltungsbereich',
      scopeWorkspace: 'Arbeitsbereich',
      workspaceLabel: 'Arbeitsbereich',
      workspacePlaceholder: 'Arbeitsbereich wählen',
      noWorkspaces: 'Es ist noch kein Arbeitsbereich registriert, daher können keine Arbeitsbereich-Prompts gespeichert werden.',
      loadingWorkspaces: 'Arbeitsbereiche werden geladen…',
      workspacesUnavailable: 'Arbeitsbereiche konnten nicht geladen werden.',
      workspaceMissing: 'Dieser Arbeitsbereich ist nicht mehr registriert. Wähle einen anderen.',
      workspaceOrphan: 'Arbeitsbereich nicht registriert',
      loadingConfig: 'Konfiguration wird geladen…',
      unavailable: 'Konfiguration ist nicht verfügbar.',
      readOnly: 'Konfiguration ist schreibgeschützt.',
      errTitle: 'Ein Titel ist erforderlich.',
      errTitleLength: 'Der Titel darf höchstens 120 Zeichen lang sein.',
      errText: 'Der Prompt-Inhalt ist erforderlich.',
      errTextLength: 'Der Inhalt darf höchstens 8000 Zeichen lang sein.',
      errWorkspace: 'Wähle einen Arbeitsbereich für einen Arbeitsbereich-Prompt.',
      errDuplicate: 'Ein Prompt mit diesem Titel existiert bereits in diesem Geltungsbereich und Arbeitsbereich.',
      errConflict: 'Dieser Prompt wurde andernorts geändert oder gelöscht. Öffne ihn erneut.',
      errLimit: 'Es können höchstens 100 Prompts gespeichert werden.',
      errSave: 'Nicht gespeichert — die Konfiguration hat sich geändert oder wurde abgelehnt. Überprüfe die Werte und versuche es erneut.',
      retry: 'Erneut versuchen',
      actionOpenConfig: 'Prompt-Einstellungen öffnen',
      actionOpenConfigHint: 'Öffnet direkt den Prompt-Verwaltungsbereich.',
      actionInsertPickerHint: 'Öffnet dieselbe Auswahl wie der /prompt-Befehl.',
      actionPreset: 'Vordefinierten Prompt {n} einfügen',
      actionPresetHint: 'Der {n}. Prompt der Auswahl (erst Arbeitsbereich, dann global); ohne Wirkung, wenn er nicht existiert.',
      actionOptimizeHint: 'Optimiert den Entwurf im Eingabefeld mit dem Sitzungsmodell — dieselbe Umschreibung wie der Optimieren-Button.',
      overlayHint: 'Esc zum Schließen drücken',
      close: 'Schließen',
      optimizeTooltip: 'Aktuellen Prompt optimieren',
      optimizeWorking: 'Optimieren…',
      optimizeFailed: 'Die Prompt-Optimierung ist fehlgeschlagen.',
      optimizeStale: 'Der Entwurf hat sich während der Optimierung geändert; der optimierte Text wurde nicht übernommen.',
      featuresTitle: 'Funktionen',
      featureInsertLabel: 'Prompt einfügen',
      featureInsertHint: 'Zeigt den Lesezeichen-Button rechts im Eingabefeld und bietet den Befehl /prompt an. Wenn aus, werden beide ausgeblendet.',
      featureOptimizeLabel: 'Prompt-Optimierung',
      featureOptimizeHint: 'Zeigt den Optimieren-Button links neben dem Lesezeichen-Button. Ein Klick lässt das Sitzungsmodell den aktuellen Entwurf umschreiben: weniger umgangssprachlich, klarere Aufgabe.',
    }

    const RU = {
      tooltip: 'Вставить сохранённый промпт',
      search: 'Поиск промптов',
      workspaceGroup: 'Эта рабочая область',
      globalGroup: 'Глобальные',
      empty: 'Сохранённых промптов пока нет.',
      noResults: 'Нет подходящего промпта.',
      commandLabel: 'Промпты',
      commandDescription: 'Вставить сохранённый промпт',
      stale: 'Этот промпт больше не загружен; откройте выбор заново.',
      sessionGone: 'Этот диалог больше не открыт.',
      pageTitle: 'Промпты',
      pageHint: 'Эти промпты отображаются в селекторе /prompt поля ввода и в кнопке-закладке. Изменения вступают в силу при следующем открытии селектора. Промпты хранятся в конфигурации профиля в открытом виде; не храните здесь секреты.',
      add: 'Новый промпт',
      searchPlaceholder: 'Поиск по названию или тексту',
      insertionLabel: 'Вставка в',
      insertionCursor: 'Позиция курсора',
      insertionStart: 'Начало поля ввода',
      insertionEnd: 'Конец поля ввода',
      insertionHint: 'Куда этот промпт попадает в поле ввода. По умолчанию — позиция курсора.',
      insertBlocked: 'Поле ввода не приняло промпт; попробуйте ещё раз.',
      workspacePrompts: 'Промпты рабочей области',
      globalPrompts: 'Глобальные промпты',
      edit: 'Изменить',
      delete: 'Удалить',
      confirmDelete: 'Удалить этот промпт?',
      cancel: 'Отмена',
      save: 'Сохранить',
      saving: 'Сохранение…',
      titleLabel: 'Название',
      textLabel: 'Текст промпта',
      scopeLabel: 'Область действия',
      scopeWorkspace: 'Рабочая область',
      workspaceLabel: 'Рабочая область',
      workspacePlaceholder: 'Выберите рабочую область',
      noWorkspaces: 'Рабочие области ещё не зарегистрированы, поэтому промпты рабочей области сохранить нельзя.',
      loadingWorkspaces: 'Загрузка рабочих областей…',
      workspacesUnavailable: 'Не удалось загрузить рабочие области.',
      workspaceMissing: 'Эта рабочая область больше не зарегистрирована. Выберите другую.',
      workspaceOrphan: 'рабочая область не зарегистрирована',
      loadingConfig: 'Загрузка конфигурации…',
      unavailable: 'Конфигурация недоступна.',
      readOnly: 'Конфигурация доступна только для чтения.',
      errTitle: 'Требуется название.',
      errTitleLength: 'Название должно быть не длиннее 120 символов.',
      errText: 'Требуется текст промпта.',
      errTextLength: 'Текст должен быть не длиннее 8000 символов.',
      errWorkspace: 'Выберите рабочую область для промпта рабочей области.',
      errDuplicate: 'Промпт с таким названием уже существует в этой области действия и рабочей области.',
      errConflict: 'Этот промпт был изменён или удалён в другом месте. Откройте его заново.',
      errLimit: 'Можно сохранить не более 100 промптов.',
      errSave: 'Не сохранено — конфигурация изменилась или изменение отклонено. Проверьте значения и попробуйте снова.',
      retry: 'Повторить',
      actionOpenConfig: 'Открыть настройки промптов',
      actionOpenConfigHint: 'Напрямую открывает панель управления промптами.',
      actionInsertPickerHint: 'Открывает тот же селектор, что и команда /prompt.',
      actionPreset: 'Вставить предустановленный промпт {n}',
      actionPresetHint: '{n}-й промпт селектора (сначала рабочей области, затем глобальные); ничего не делает, если его нет.',
      actionOptimizeHint: 'Оптимизирует черновик в поле ввода моделью сессии — то же переписывание, что и по кнопке оптимизации.',
      overlayHint: 'Нажмите Esc, чтобы закрыть',
      close: 'Закрыть',
      optimizeTooltip: 'Оптимизировать текущий промпт',
      optimizeWorking: 'Оптимизация…',
      optimizeFailed: 'Не удалось оптимизировать промпт.',
      optimizeStale: 'Черновик изменился во время оптимизации; оптимизированный текст не применён.',
      featuresTitle: 'Функции',
      featureInsertLabel: 'Вставка промпта',
      featureInsertHint: 'Показывает кнопку-закладку справа от поля ввода и команду /prompt. При выключении обе скрываются.',
      featureOptimizeLabel: 'Оптимизация промпта',
      featureOptimizeHint: 'Показывает кнопку оптимизации слева от кнопки-закладки. По нажатию модель сессии переписывает текущий черновик: меньше разговорных оборотов, яснее задача.',
    }

    const PT = {
      tooltip: 'Inserir um prompt salvo',
      search: 'Pesquisar prompts',
      workspaceGroup: 'Este workspace',
      globalGroup: 'Global',
      empty: 'Nenhum prompt salvo ainda.',
      noResults: 'Nenhum prompt correspondente.',
      commandLabel: 'Prompts',
      commandDescription: 'Inserir um prompt salvo',
      stale: 'Este prompt não está mais carregado; abra o seletor novamente.',
      sessionGone: 'Esta conversa não está mais aberta.',
      pageTitle: 'Prompts',
      pageHint: 'Esses prompts aparecem no seletor /prompt do campo de entrada e no botão de marcador. As alterações entram em vigor na próxima vez que o seletor for aberto. Os prompts são armazenados em texto simples na configuração do perfil; não armazene segredos.',
      add: 'Novo prompt',
      searchPlaceholder: 'Pesquisar por título ou corpo',
      insertionLabel: 'Inserir em',
      insertionCursor: 'Posição do cursor',
      insertionStart: 'Início do campo de entrada',
      insertionEnd: 'Fim do campo de entrada',
      insertionHint: 'Onde este prompt entra no campo de entrada. O padrão é a posição do cursor.',
      insertBlocked: 'O campo de entrada não aceitou o prompt; tente novamente.',
      workspacePrompts: 'Prompts do workspace',
      globalPrompts: 'Prompts globais',
      edit: 'Editar',
      delete: 'Excluir',
      confirmDelete: 'Excluir este prompt?',
      cancel: 'Cancelar',
      save: 'Salvar',
      saving: 'Salvando…',
      titleLabel: 'Título',
      textLabel: 'Corpo do prompt',
      scopeLabel: 'Escopo',
      scopeWorkspace: 'Workspace',
      workspaceLabel: 'Workspace',
      workspacePlaceholder: 'Escolha um workspace',
      noWorkspaces: 'Nenhum workspace está registrado ainda, então prompts de workspace não podem ser salvos.',
      loadingWorkspaces: 'Carregando workspaces…',
      workspacesUnavailable: 'Não foi possível carregar os workspaces.',
      workspaceMissing: 'Este workspace não está mais registrado. Escolha outro.',
      workspaceOrphan: 'workspace não registrado',
      loadingConfig: 'Carregando configuração…',
      unavailable: 'A configuração está indisponível.',
      readOnly: 'A configuração é somente leitura.',
      errTitle: 'Um título é obrigatório.',
      errTitleLength: 'O título deve ter no máximo 120 caracteres.',
      errText: 'O corpo do prompt é obrigatório.',
      errTextLength: 'O corpo deve ter no máximo 8000 caracteres.',
      errWorkspace: 'Escolha um workspace para um prompt de workspace.',
      errDuplicate: 'Já existe um prompt com esse título nesse escopo e workspace.',
      errConflict: 'Este prompt foi alterado ou excluído em outro lugar. Reabra-o.',
      errLimit: 'No máximo 100 prompts podem ser salvos.',
      errSave: 'Não salvo — a configuração mudou ou foi recusada. Revise os valores e tente novamente.',
      retry: 'Tentar novamente',
      actionOpenConfig: 'Abrir as configurações de prompts',
      actionOpenConfigHint: 'Abre diretamente o painel de gerenciamento de prompts.',
      actionInsertPickerHint: 'Abre o mesmo seletor que o comando /prompt.',
      actionPreset: 'Inserir o prompt predefinido {n}',
      actionPresetHint: 'O prompt número {n} do seletor (primeiro os do workspace, depois os globais); não faz nada se não existir.',
      actionOptimizeHint: 'Otimiza o rascunho do campo de entrada com o modelo da sessão — a mesma reescrita do botão de otimização.',
      overlayHint: 'Pressione Esc para fechar',
      close: 'Fechar',
      optimizeTooltip: 'Otimizar o prompt atual',
      optimizeWorking: 'Otimizando…',
      optimizeFailed: 'A otimização do prompt falhou.',
      optimizeStale: 'O rascunho mudou durante a otimização; o texto otimizado não foi aplicado.',
      featuresTitle: 'Recursos',
      featureInsertLabel: 'Inserir prompt',
      featureInsertHint: 'Mostra o botão de marcador à direita do campo de entrada e oferece o comando /prompt. Quando desativado, ambos ficam ocultos.',
      featureOptimizeLabel: 'Otimização de prompt',
      featureOptimizeHint: 'Mostra o botão de otimização à esquerda do botão de marcador. Ao clicar, o modelo da sessão reescreve o rascunho atual: menos linguagem coloquial e uma tarefa mais clara.',
    }

    const CSS = `
.dsh-mm-prompt-button {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-specific-selector);
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-solid);
  }
}
.dsh-mm-prompt-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-mm-prompt-button:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-buttonFlash,
.dsh-mm-prompt-buttonFlash:not(:disabled) {
  background: var(--dsw-alias-state-error-tertiary, var(--dsw-alias-interactive-bg-hover-solid));
  color: var(--dsw-alias-state-error-primary);
}
.dsh-mm-prompt-spin {
  animation: dsh-mm-prompt-rotate 0.9s linear infinite;
  transform-origin: center;
}
@keyframes dsh-mm-prompt-rotate {
  to { transform: rotate(360deg); }
}
.dsh-mm-prompt-featureList {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-mm-prompt-featureRow {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}
.dsh-mm-prompt-featureRow + .dsh-mm-prompt-featureRow {
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-mm-prompt-featureText {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-mm-prompt-featureLabel {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-switch {
  flex: none;
  position: relative;
  width: 36px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: var(--dsw-alias-border-l4);
  cursor: pointer;
  transition: background 0.15s ease;
}
.dsh-mm-prompt-switch[aria-checked="true"] {
  background: var(--dsw-alias-state-business-primary);
}
.dsh-mm-prompt-switch:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-switch:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-mm-prompt-switchThumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, #000 24%, transparent);
  transition: transform 0.15s ease;
}
.dsh-mm-prompt-switch[aria-checked="true"] .dsh-mm-prompt-switchThumb {
  transform: translateX(16px);
}
.dsh-mm-prompt-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dsh-mm-prompt-pageHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.dsh-mm-prompt-pageHeadText {
  min-width: 0;
}
.dsh-mm-prompt-pageTitle {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-pageHint {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-mm-prompt-search {
  flex: 1;
  min-width: 0;
  height: 34px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-mm-prompt-search::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-mm-prompt-search:focus-visible,
.dsh-mm-prompt-input:focus-visible,
.dsh-mm-prompt-textarea:focus-visible,
.dsh-mm-prompt-select:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-mm-prompt-primary {
  flex: none;
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-state-business-tertiary);
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-business-tertiary), var(--dsw-alias-state-business-primary) 6%);
  }
}
.dsh-mm-prompt-primary:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-mm-prompt-secondary {
  flex: none;
  height: 32px;
  padding: 0 14px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-secondary:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-mm-prompt-secondary:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-mm-prompt-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsh-mm-prompt-groupTitle {
  padding: 10px 0 4px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: transparent;
}
.dsh-mm-prompt-rowMain {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-mm-prompt-rowTitle {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-rowMeta {
  overflow-wrap: anywhere;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-mm-prompt-rowPreview {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-rowActions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}
.dsh-mm-prompt-textButton {
  padding: 4px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.dsh-mm-prompt-textButton:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-textButton:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-danger {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-mm-prompt-error {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-mm-prompt-empty {
  padding: 24px 12px;
  text-align: center;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-mm-prompt-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsh-mm-prompt-label {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-input,
.dsh-mm-prompt-select,
.dsh-mm-prompt-textarea {
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-mm-prompt-input,
.dsh-mm-prompt-select {
  height: 34px;
  padding: 0 12px;
}
.dsh-mm-prompt-textarea {
  min-height: 120px;
  padding: 8px 12px;
  resize: vertical;
  line-height: 1.5;
}
.dsh-mm-prompt-segmented {
  display: inline-flex;
  gap: 6px;
}
.dsh-mm-prompt-segment {
  height: 28px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.dsh-mm-prompt-segment[aria-pressed="true"] {
  border-color: transparent;
  background: var(--dsw-alias-state-business-tertiary);
  color: var(--dsw-alias-state-business-primary);
}
@media (hover: hover) {
  .dsh-mm-prompt-segment:hover:not(:disabled):not([aria-pressed="true"]) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-mm-prompt-segment:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-editorActions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.dsh-mm-prompt-overlayBackdrop {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: var(--dsw-alias-bg-mask-1);
  pointer-events: auto;
}
.dsh-mm-prompt-overlayPanel {
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  border-radius: 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 16px 48px color-mix(in srgb, #000 28%, transparent);
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
}
.dsh-mm-prompt-overlayPanel:focus {
  outline: none;
}
.dsh-mm-prompt-overlayHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-mm-prompt-overlayTitle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
}
.dsh-mm-prompt-overlayHint {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--dsw-alias-label-tertiary);
  margin-left: 6px;
}
.dsh-mm-prompt-overlayBody {
  padding: 14px 18px 18px;
  overflow: auto;
}
@media (max-width: 640px) {
  .dsh-mm-prompt-overlayBackdrop {
    padding: 12px;
  }
}
`

    const normalizePath = value => String(value ?? '').replace(/\\/g, '/').replace(/\/+$/, '')

    const isStoredPrompt = value => value !== null && typeof value === 'object'
      && typeof value.id === 'string' && typeof value.title === 'string' && typeof value.text === 'string'
      && (value.scope === 'global' || value.scope === 'workspace')

    const offeredIn = (prompt, workspacePath) => prompt.scope === 'global'
      || (typeof workspacePath === 'string' && workspacePath !== ''
        && normalizePath(prompt.workspace) === normalizePath(workspacePath))

    /** The workspace a session is accounted to, from the same snapshot the button hook reads. */
    const workspacePathOf = (models, sessionId) => {
      if (models === undefined || models.list === undefined) return null
      const snapshot = models.list.getSnapshot()
      for (const workspace of snapshot.items) {
        if (workspace.sessionIds.includes(sessionId)) return workspace.path
      }
      return null
    }

    /** Where a picked prompt lands in the composer; matches the Host schema. */
    const INSERTION_MODES = ['cursor', 'start', 'end']
    const INSERTION_LABELS = { cursor: 'insertionCursor', start: 'insertionStart', end: 'insertionEnd' }
    const normalizeInsertion = value => INSERTION_MODES.includes(value) ? value : 'cursor'

    /** The insertion position one stored prompt carries; older rows default to the caret. */
    const insertionOf = prompt => normalizeInsertion(prompt.insertion)

    /** Context marker the bookmark button adds, so the pick knows the draft is not the trigger token. */
    const BUTTON_OPENED = 'dsh-mm-prompt-button'

    /** Host slash command that runs the draft through the session model and returns the rewrite. */
    const OPTIMIZE_COMMAND = 'prompt-optimize'

    /** Read this plugin's stored prompt list through the settings namespace. */
    const loadPrompts = async (ctx) => {
      const response = await ctx.remote.settings.describe()
      if (!response.ok) throw new Error(response.error?.message ?? 'prompts could not be loaded')
      const namespace = response.value.namespaces.find(row => row.ns === ENTRY_ID)
      const stored = namespace !== undefined && Array.isArray(namespace.value?.prompts)
        ? namespace.value.prompts : []
      return stored.filter(isStoredPrompt)
    }

    /** Collapse whitespace and bound one row size; the shell searches this text. */
    const previewOf = (text, limit) => {
      const collapsed = text.replace(/\s+/g, ' ').trim()
      return collapsed.length > limit ? `${collapsed.slice(0, limit)}…` : collapsed
    }

    /** Same bounds the Host tool enforces. */
    const MAX_PROMPTS = 100
    const MAX_TITLE = 120
    const MAX_TEXT = 8000

    /** Local prompt identity; `crypto.randomUUID` is unavailable outside secure contexts. */
    const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

    /** Minimal observable store; plain functions toggle the Alt+P → C overlay. */
    const createStore = (initial) => {
      let state = initial
      const listeners = new Set()
      return {
        getSnapshot: () => state,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set(next) {
          state = next
          for (const listener of [...listeners]) {
            try { listener() } catch (error) { console.error('dsh-mm-prompt: store listener failed', error) }
          }
        },
      }
    }
    const overlayStore = createStore({ open: false })
    const openConfigOverlay = () => overlayStore.set({ open: true })
    const closeConfigOverlay = () => overlayStore.set({ open: false })

    /**
     * The two feature switches, mirrored from the plugin configuration. The
     * Host defaults both to on and an absent field reads as enabled, so the
     * store starts enabled and only an explicit `false` hides a button.
     */
    const featureStore = createStore({ insert: true, optimize: true })

    /** The preset shortcuts address prompts 1–10; physical codes Digit1…Digit9 then Digit0. */
    const PRESET_COUNT = 10
    const digitCodeOf = n => (n === 10 ? 'Digit0' : `Digit${n}`)

    return {
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.commands', 'commandUi', 'sessions', 'workspaces'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        // Baselines plus every additional language the locale service ships;
        // the picker and settings page follow Settings → General live because
        // the components subscribe to the locale snapshot and t() reads the
        // active locale at call time.
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN, ja: JA, es: ES, fr: FR, de: DE, ru: RU, pt: PT }), 'dsh-mm-prompt: dictionaries')

        /**
         * Mirror the feature switches out of the plugin configuration. The
         * initial read runs once at apply; later writes arrive through the
         * settings document event, so toggling a switch on the Settings page
         * hides or shows the composer buttons in place.
         */
        const refreshFeatures = async () => {
          try {
            const response = await ctx.remote.settings.describe()
            if (!response.ok) return
            const namespace = response.value.namespaces.find(row => row.ns === ENTRY_ID)
            const value = namespace !== undefined && namespace.value !== null && typeof namespace.value === 'object'
              ? namespace.value : {}
            const next = { insert: value.insertPrompt !== false, optimize: value.optimizePrompt !== false }
            const current = featureStore.getSnapshot()
            if (current.insert !== next.insert || current.optimize !== next.optimize) featureStore.set(next)
          } catch {
            // Keep the previous switches when the configuration cannot be read.
          }
        }
        void refreshFeatures()
        ctx.effect(() => {
          try {
            return ctx.remote.$on('settings/document-updated', () => { void refreshFeatures() })
          } catch (error) {
            console.error('dsh-mm-prompt: settings watch failed', error)
            return undefined
          }
        }, 'dsh-mm-prompt: feature switch watch')
        const useFeatures = () => React.useSyncExternalStore(featureStore.subscribe, featureStore.getSnapshot)

        const promptTexts = new Map()

        /**
         * The detect-coordinate span one prompt overwrites. The typed `/prompt`
         * entry leaves its token as the whole draft, so that path replaces the
         * token; the bookmark button keeps the draft and honours the prompt's own
         * position (caret, start, or end).
         * @param caret - the draft revision a splice must match, plus the live
         * selection span (which the open picker's search field may have cleared).
         * @param detectText - the draft in detect coordinates, or null when unavailable.
         * @param mode - the picked prompt's insertion position.
         * @param options.replaceToken - whether the whole draft is the trigger token.
         * @param options.openCaret - the selection captured when the button was clicked.
         * @returns the ordered [start, end) span to replace.
         */
        const insertionSpan = (caret, detectText, mode, options) => {
          const { replaceToken, openCaret } = options
          if (replaceToken) {
            return {
              start: 0,
              end: detectText === null ? caret.end : detectText.length,
              draftRev: caret.draftRev,
            }
          }
          if (mode === 'start') return { start: 0, end: 0, draftRev: caret.draftRev }
          if (mode === 'end') {
            const at = detectText === null ? caret.end : detectText.length
            return { start: at, end: at, draftRev: caret.draftRev }
          }
          // The picker's search field takes focus, so the live selection may be
          // gone by pick time; the click-time caret is what the user saw.
          if (openCaret !== undefined) {
            return { start: openCaret.start, end: openCaret.end, draftRev: caret.draftRev }
          }
          return caret
        }

        /**
         * The picker's exact offer for one workspace: visible prompts with the
         * workspace group first, then the global group, each alphabetically.
         * The keyboard presets (Alt+P → 1…0) address this same order.
         */
        const orderedVisiblePrompts = (stored, workspacePath) => {
          const visible = stored.filter(prompt => offeredIn(prompt, workspacePath))
          const byTitle = (left, right) => left.title.localeCompare(right.title)
          return [
            ...visible.filter(prompt => prompt.scope === 'workspace').sort(byTitle),
            ...visible.filter(prompt => prompt.scope === 'global').sort(byTitle),
          ]
        }

        /** The session the main view currently shows, via the same mainView retention the shell uses. */
        const currentSessionId = () => {
          const list = ctx.sessions.list
          if (list === undefined) return undefined
          const snapshot = list.getSnapshot()
          const rows = snapshot !== undefined && snapshot.byId !== null && typeof snapshot.byId === 'object'
            ? Object.values(snapshot.byId) : []
          const main = rows.find(row => ((row?.retainedBy?.mainView) ?? 0) > 0)
          return main?.id
        }

        /** The composer input machine of one session, or undefined outside a live conversation. */
        const inputFor = (sessionId) => {
          const sessionScope = ctx.sessions.scope(sessionId)
          if (sessionScope === undefined) return undefined
          const conversation = ctx.get('conversation')
          if (conversation === undefined) return undefined
          return conversation.input.for(sessionScope)
        }

        /**
         * Insert one stored prompt into a session's composer draft. The
         * keyboard entry points land here with the draft's live caret; the
         * `/prompt` token path replaces the token, and the button passes its
         * click-time caret back in.
         * @returns false when the composer refused (busy phase, stale revision).
         */
        const insertPromptInto = (sessionId, prompt, options = {}) => {
          const input = inputFor(sessionId)
          if (input === undefined) return false
          const caret = input.actions.captureInsertion()
          const detectText = typeof input.projection?.detectText === 'string'
            ? input.projection.detectText : null
          const span = insertionSpan(caret, detectText, insertionOf(prompt), {
            replaceToken: options.replaceToken === true,
            openCaret: options.openCaret,
          })
          return input.actions.insertText(prompt.text, span)
        }

        /** Best-effort composer focus, so a keyboard-inserted prompt lands with a visible caret. */
        const focusComposerInput = () => {
          const input = document.querySelector('[data-composer-input]')
            ?? document.querySelector('[data-composer-card] textarea')
          if (input !== null && typeof input.focus === 'function') input.focus()
        }

        /**
         * Optimize one session's composer draft through the Host
         * `/prompt-optimize` command, shared by the composer button and the
         * Alt+P → O chord. The insert is guarded by the click-time revision,
         * so a draft edited during the call is never clobbered; the command's
         * own chat node keeps a discarded rewrite visible.
         * @returns 'applied', 'empty' (no draft to optimize), 'stale' (the
         *   draft changed mid-call and was kept), or an error with a message.
         */
        const optimizeDraftIn = async (sessionId) => {
          const input = inputFor(sessionId)
          if (input === undefined) return { status: 'error', message: t('sessionGone') }
          const snapshot = typeof input.state?.getSnapshot === 'function' ? input.state.getSnapshot() : undefined
          const draft = typeof snapshot?.draft === 'string' ? snapshot.draft : ''
          if (draft.trim() === '') return { status: 'empty' }
          const caret = input.actions.captureInsertion()
          const detectText = typeof input.projection?.detectText === 'string'
            ? input.projection.detectText : null
          const span = {
            start: 0,
            end: detectText === null ? caret.end : detectText.length,
            draftRev: caret.draftRev,
          }
          let response
          try {
            response = await ctx.remote.commands.execute(sessionId, `/${OPTIMIZE_COMMAND} ${draft}`, [])
          } catch (reason) {
            return { status: 'error', message: reason instanceof Error ? reason.message : String(reason) }
          }
          if (!response.ok) {
            return { status: 'error', message: response.error?.message ?? t('optimizeFailed') }
          }
          const result = response.value?.result
          if (result === undefined || result === null || result.kind !== 'success'
            || typeof result.text !== 'string' || result.text.trim() === '') {
            return {
              status: 'error',
              message: result !== undefined && result !== null && typeof result.text === 'string' && result.text !== ''
                ? result.text : t('optimizeFailed'),
            }
          }
          return input.actions.insertText(result.text.trim(), span)
            ? { status: 'applied' }
            : { status: 'stale' }
        }

        /**
         * Alt+P → O: optimize the draft of the session the main view shows.
         * Mirrors the preset chords: an empty draft, a missing session, or the
         * feature switched off is a silent no-op, while handler failures land
         * in the session's command node.
         */
        const runOptimize = async () => {
          if (!featureStore.getSnapshot().optimize) return
          const sessionId = currentSessionId()
          if (sessionId === undefined) return
          const outcome = await optimizeDraftIn(sessionId)
          if (outcome.status === 'applied') focusComposerInput()
        }

        // One spec serves both entry points: the `/prompt` contribution and the
        // button's direct opening of the same popup shell.
        const promptSpec = {
          kind: 'popupSelect',
          searchMode: 'substring',
          searchLabels: () => ({
            placeholder: t('search'),
            empty: t('empty'),
            noResults: t('noResults'),
          }),
          options: async (session, signal) => {
            const stored = await loadPrompts(ctx)
            if (signal.aborted) return []
            const workspacePath = workspacePathOf(ctx.workspaces, session.sessionId)
            const options = []
            for (const prompt of orderedVisiblePrompts(stored, workspacePath)) {
              promptTexts.set(prompt.id, { text: prompt.text, insertion: insertionOf(prompt) })
              options.push({
                id: prompt.id,
                label: prompt.title,
                // The shell filters on label + detail, so the collapsed body
                // makes full-text search work while the row stays one line.
                detail: previewOf(prompt.text, 2000),
                group: prompt.scope === 'workspace'
                  ? { name: 'workspace', label: t('workspaceGroup') }
                  : { name: 'global', label: t('globalGroup') },
              })
            }
            return options
          },
          onSelect: (option, context) => {
            const choice = promptTexts.get(option.id)
            if (choice === undefined) throw new Error(t('stale'))
            const sessionId = context?.sessionId
            if (ctx.sessions.scope(sessionId) === undefined) throw new Error(t('sessionGone'))
            // A typed `/prompt` fills the whole draft, so the token is what the
            // prompt replaces; the button keeps whatever the user wrote.
            const openedByButton = context?.openedBy === BUTTON_OPENED
            const openCaret = openedByButton && context.caret !== null && typeof context.caret === 'object'
              ? context.caret : undefined
            // The shell consumes its trigger token afterwards and restores the
            // composer focus; the revision it guards against has already moved.
            if (!insertPromptInto(sessionId, choice, { replaceToken: !openedByButton, openCaret })) {
              throw new Error(t('insertBlocked'))
            }
          },
        }

        ctx.effect(() => ctx.commandUi.register({
          name: 'prompt',
          label: () => t('commandLabel'),
          description: () => t('commandDescription'),
          available: () => featureStore.getSnapshot().insert,
          ui: promptSpec,
        }), 'dsh-mm-prompt: /prompt command')

        const localeSubscribe = listener => ctx.locale.subscribe(listener)
        const localeSnapshot = () => ctx.locale.getSnapshot()
        const useLocale = () => React.useSyncExternalStore(localeSubscribe, localeSnapshot)
        const Style = () => h('style', { 'data-dsh-mm-prompt': '' }, CSS)

        const PromptIcon = () => h('svg', {
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M6.6 4.6h10.8a1 1 0 0 1 1 1v14.1l-6.4-4.3-6.4 4.3V5.6a1 1 0 0 1 1-1z' }))

        /** Open the shared picker for one session, exactly as `/prompt` does. */
        const openPicker = (sessionId, insertion) => {
          const sessionScope = ctx.sessions.scope(sessionId)
          if (sessionScope === undefined) return
          let controller
          try {
            controller = ctx.commandUi.popupFor(sessionScope)
          } catch {
            return
          }
          if (controller === null || typeof controller !== 'object' || typeof controller.open !== 'function') return
          // The button inserted no `/prompt` token: a deliberately stale span
          // makes the shell's post-selection token consume a no-op, and the
          // context carries the click-time caret the pick must splice into.
          controller.open('prompt', promptSpec, {
            sessionId,
            openedBy: BUTTON_OPENED,
            caret: { start: insertion.start, end: insertion.end },
          }, {
            via: 'menu',
            span: { start: insertion.start, end: insertion.end, draftRev: -1 },
          })
        }

        /** Alt+P → J: open the picker for the session the main view shows. */
        const runInsertPicker = () => {
          const sessionId = currentSessionId()
          if (sessionId === undefined) return
          const input = inputFor(sessionId)
          if (input === undefined) return
          openPicker(sessionId, input.actions.captureInsertion())
        }

        /**
         * Alt+P → 1…9,0: insert the Nth prompt of the picker's offer into the
         * main view's composer, honoring that prompt's own insertion position.
         * A missing Nth prompt is a no-op ("if any").
         */
        const runPreset = (index) => async () => {
          const sessionId = currentSessionId()
          if (sessionId === undefined) return
          const stored = await loadPrompts(ctx)
          const workspacePath = workspacePathOf(ctx.workspaces, sessionId)
          const prompt = orderedVisiblePrompts(stored, workspacePath)[index]
          if (prompt === undefined) return
          if (!insertPromptInto(sessionId, prompt)) return
          focusComposerInput()
        }

        /**
         * Keymap actions for the optional `dsh-mm-keyboard` companion plugin:
         * Alt+P → C opens this plugin's configuration, Alt+P → J opens the
         * picker (the same surface as `/prompt`), Alt+P → O optimizes the
         * draft, and Alt+P → 1…9,0 insert the first ten prompts of the
         * picker's offer. The dependency is deliberately soft — `ctx.get` plus
         * the service-arrival event — so every other feature keeps working
         * when keyboard is absent, and a keyboard reload re-registers against
         * the fresh service.
         */
        ctx.effect(() => {
          let disposeModule
          const attach = (keymap) => {
            if (keymap === null || typeof keymap !== 'object' || typeof keymap.registerModule !== 'function') return
            try {
              if (typeof disposeModule === 'function') disposeModule()
            } catch (_error) { /* the previous provider is already unloading */ }
            const actions = [
              {
                id: 'dsh-mm-prompt.open-config',
                label: () => t('actionOpenConfig'),
                description: () => t('actionOpenConfigHint'),
                scopes: ['main'],
                defaultSequence: [
                  { code: 'KeyP', modifiers: ['alt'] },
                  { code: 'KeyC', modifiers: [] },
                ],
                order: 0,
                run: () => { openConfigOverlay() },
              },
              {
                id: 'dsh-mm-prompt.insert',
                label: () => t('commandDescription'),
                description: () => t('actionInsertPickerHint'),
                scopes: ['main'],
                defaultSequence: [
                  { code: 'KeyP', modifiers: ['alt'] },
                  { code: 'KeyJ', modifiers: [] },
                ],
                order: 1,
                run: () => { runInsertPicker() },
              },
              {
                id: 'dsh-mm-prompt.optimize',
                label: () => t('optimizeTooltip'),
                description: () => t('actionOptimizeHint'),
                scopes: ['main'],
                defaultSequence: [
                  { code: 'KeyP', modifiers: ['alt'] },
                  { code: 'KeyO', modifiers: [] },
                ],
                order: 2,
                run: () => { void runOptimize() },
              },
            ]
            for (let index = 0; index < PRESET_COUNT; index += 1) {
              actions.push({
                id: `dsh-mm-prompt.preset-${index + 1}`,
                label: () => t('actionPreset', { n: index + 1 }),
                description: () => t('actionPresetHint', { n: index + 1 }),
                scopes: ['main'],
                defaultSequence: [
                  { code: 'KeyP', modifiers: ['alt'] },
                  { code: digitCodeOf(index + 1), modifiers: [] },
                ],
                order: 3 + index,
                run: runPreset(index),
              })
            }
            disposeModule = keymap.registerModule({
              id: 'dsh-mm-prompt',
              title: () => t('pageTitle'),
              actions,
            })
          }
          attach(ctx.get('keymap'))
          let off = () => {}
          try {
            off = ctx.on('internal/service', (name, value) => {
              if (name !== 'keymap') return
              attach(value)
            })
          } catch (error) {
            console.error('dsh-mm-prompt: keymap arrival listener failed', error)
          }
          return () => {
            off()
            try {
              if (typeof disposeModule === 'function') disposeModule()
            } catch (_error) { /* the keyboard fiber is already unloading */ }
          }
        }, 'dsh-mm-prompt: keymap actions')

        /**
         * The Alt+P → C overlay: the Settings page rendered as a modal panel,
         * the same pattern dsh-mm-keyboard uses for its own configuration.
         * `data-shortcut-modal="settings"` keeps the keymap engine's `main`
         * state quiet while it is open, so a chord never types into the page.
         */
        function PromptOverlay() {
          useLocale()
          const snapshot = React.useSyncExternalStore(overlayStore.subscribe, overlayStore.getSnapshot)
          React.useEffect(() => {
            if (!snapshot.open) return undefined
            const onKey = (event) => {
              if (event.key !== 'Escape' || event.defaultPrevented || event.repeat) return
              // The inline editor handles its own Escape; only a bare overlay closes here.
              if (document.querySelector('.dsh-mm-prompt-editor') !== null) return
              event.preventDefault()
              closeConfigOverlay()
            }
            window.addEventListener('keydown', onKey)
            return () => window.removeEventListener('keydown', onKey)
          }, [snapshot.open])
          if (!snapshot.open) return null
          return h('div', {
            className: 'dsh-mm-prompt-overlayBackdrop',
            role: 'presentation',
            onPointerDown: (event) => { if (event.target === event.currentTarget) closeConfigOverlay() },
          },
            h('div', {
              className: 'dsh-mm-prompt-overlayPanel',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': t('pageTitle'),
              'data-shortcut-modal': 'settings',
              tabIndex: -1,
            },
              h('div', { className: 'dsh-mm-prompt-overlayHead' },
                h('div', { className: 'dsh-mm-prompt-overlayTitle' },
                  h(PromptIcon),
                  h('span', null, t('pageTitle')),
                  h('span', { className: 'dsh-mm-prompt-overlayHint' }, t('overlayHint'))),
                h('button', {
                  type: 'button',
                  className: 'dsh-mm-prompt-secondary',
                  'aria-label': t('close'),
                  onClick: () => { closeConfigOverlay() },
                }, t('close'))),
              h('div', { className: 'dsh-mm-prompt-overlayBody' }, h(PromptSettingsPage, { showTitle: false }))))
        }

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-mm-prompt',
          locale: NS,
        }, PromptOverlay))

        function ComposerButton(props) {
          useLocale()
          const features = useFeatures()
          const phase = props.useInput(state => state.phase)
          if (!features.insert) return null
          return h(React.Fragment, null,
            h(Style),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-button',
              title: `${t('tooltip')} (/prompt)`,
              'aria-label': t('tooltip'),
              'aria-haspopup': 'dialog',
              disabled: phase !== 'plain',
              onClick: () => { openPicker(props.sessionId, props.inputActions.captureInsertion()) },
            }, h(PromptIcon)))
        }

        /** Sparkles mark the rewrite affordance; a spinning arc replaces it while the call runs. */
        const OptimizeIcon = () => h('svg', {
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M10.5 4.5l1.5 3.9 3.9 1.5-3.9 1.5-1.5 3.9-1.5-3.9-3.9-1.5 3.9-1.5 1.5-3.9z' }),
        h('path', { d: 'M17.8 14.8l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z' }))

        const OptimizeSpinner = () => h('svg', {
          className: 'dsh-mm-prompt-spin',
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          'aria-hidden': true,
        }, h('path', { d: 'M12 3a9 9 0 1 1-9 9' }))

        /**
         * The optimization button, left of the bookmark button. Clicking sends
         * the current draft to the Host `/prompt-optimize` command — the one
         * client-callable entry point a plugin can add — and writes the settled
         * rewrite back over the whole draft. The insert uses the click-time
         * revision, so a draft edited during the call is never clobbered; the
         * command's own chat node keeps the discarded rewrite visible.
         */
        function OptimizeButton(props) {
          useLocale()
          const features = useFeatures()
          const phase = props.useInput(state => state.phase)
          const hasDraft = props.useInput(state => typeof state.draft === 'string' && state.draft.trim() !== '')
          const [busy, setBusy] = React.useState(false)
          const [notice, setNotice] = React.useState(null)
          const noticeTimer = React.useRef(null)
          React.useEffect(() => () => {
            if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
          }, [])
          if (!features.optimize) return null

          /** Brief failure feedback on the button itself; handler failures also land in the chat node. */
          const flash = (message) => {
            setNotice(message)
            if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
            noticeTimer.current = setTimeout(() => setNotice(null), 6000)
          }

          const run = async () => {
            if (busy) return
            setBusy(true)
            try {
              const outcome = await optimizeDraftIn(props.sessionId)
              if (outcome.status === 'stale') flash(t('optimizeStale'))
              else if (outcome.status === 'error') flash(outcome.message)
            } finally {
              setBusy(false)
            }
          }

          return h(React.Fragment, null,
            h(Style),
            h('button', {
              type: 'button',
              className: notice !== null ? 'dsh-mm-prompt-button dsh-mm-prompt-buttonFlash' : 'dsh-mm-prompt-button',
              title: notice ?? (busy ? t('optimizeWorking') : `${t('optimizeTooltip')} (/${OPTIMIZE_COMMAND})`),
              'aria-label': busy ? t('optimizeWorking') : t('optimizeTooltip'),
              disabled: busy || phase !== 'plain' || !hasDraft,
              onClick: () => { void run() },
            }, busy ? h(OptimizeSpinner) : h(OptimizeIcon)))
        }

        ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'dsh-mm-prompt-optimize',
          order: 10,
          label: () => t('optimizeTooltip'),
        }, OptimizeButton)), 'dsh-mm-prompt: optimize button')

        ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'dsh-mm-prompt',
          order: 20,
          label: () => t('tooltip'),
        }, ComposerButton)), 'dsh-mm-prompt: composer button')

        // The Settings page reads and writes the namespace through the settings
        // Remote directly, so a client-side schema decode cannot leave it stuck
        // on a loading state; every outcome (loading, error, unavailable, ready)
        // is rendered explicitly.
        const workspaceSource = ctx.workspaces.list
        const workspaceSubscribe = listener => workspaceSource.subscribe(listener)
        const workspaceSnapshot = () => workspaceSource.getSnapshot()

        const workspaceTitleOf = (workspaces, path) => {
          const found = workspaces.find(workspace => normalizePath(workspace.path) === normalizePath(path))
          return found === undefined ? path : found.title
        }

        /**
         * The prompt management page: the Settings section and, with the page
         * title suppressed, the body of the Alt+P → C overlay (whose own head
         * already carries the title).
         */
        function PromptSettingsPage(props) {
          const showTitle = props?.showTitle !== false
          useLocale()
          const workspaceState = React.useSyncExternalStore(workspaceSubscribe, workspaceSnapshot)
          const workspaces = Array.isArray(workspaceState?.items) ? workspaceState.items : []
          const workspacesReady = workspaceState?.phase === 'ready'
          const workspacesFailed = workspaceState?.state === 'error'
          const [view, setView] = React.useState({
            status: 'loading',
            prompts: [],
            insertPrompt: true,
            optimizePrompt: true,
            revision: undefined,
            writable: true,
            error: null,
          })
          const [editing, setEditing] = React.useState(null)
          const [confirming, setConfirming] = React.useState(null)
          const [saving, setSaving] = React.useState(false)
          const [error, setError] = React.useState(null)
          const [fieldErrors, setFieldErrors] = React.useState({})
          const [query, setQuery] = React.useState('')
          const [focusToken, setFocusToken] = React.useState(0)
          const titleRef = React.useRef(null)
          const confirmRef = React.useRef(null)
          const addRef = React.useRef(null)
          const searchRef = React.useRef(null)
          const wasEditing = React.useRef(false)
          const wasConfirming = React.useRef(null)

          const readRevision = async () => {
            try {
              const response = await ctx.remote.settings.describe()
              if (!response.ok) return undefined
              return response.value.namespaces.find(row => row.ns === ENTRY_ID)?.revision
            } catch {
              return undefined
            }
          }

          const refresh = async () => {
            try {
              const response = await ctx.remote.settings.describe()
              if (!response.ok) {
                setView({
                  status: 'error',
                  prompts: [],
                  revision: undefined,
                  writable: false,
                  error: response.error?.message ?? null,
                })
                return
              }
              const namespace = response.value.namespaces.find(row => row.ns === ENTRY_ID)
              if (namespace === undefined) {
                setView({
                  status: 'unavailable',
                  prompts: [],
                  revision: undefined,
                  writable: response.value.writable,
                  error: null,
                })
                return
              }
              setView({
                status: 'ready',
                prompts: Array.isArray(namespace.value?.prompts) ? namespace.value.prompts : [],
                insertPrompt: namespace.value?.insertPrompt !== false,
                optimizePrompt: namespace.value?.optimizePrompt !== false,
                revision: namespace.revision,
                writable: response.value.writable,
                error: null,
              })
            } catch (reason) {
              setView({
                status: 'error',
                prompts: [],
                revision: undefined,
                writable: false,
                error: reason instanceof Error ? reason.message : String(reason),
              })
            }
          }

          React.useEffect(() => { void refresh() }, [])
          React.useEffect(() => {
            let off = () => {}
            try {
              off = ctx.remote.$on('settings/document-updated', () => { void refresh() })
            } catch {
              return undefined
            }
            return off
          }, [])

          const raw = Array.isArray(view.prompts) ? view.prompts : []
          const stored = raw.filter(isStoredPrompt)
          const writable = view.status === 'ready' && view.writable
          const needle = query.trim().toLowerCase()
          const matching = stored.filter(prompt => needle === ''
            || prompt.title.toLowerCase().includes(needle)
            || prompt.text.toLowerCase().includes(needle))
          const byTitle = (left, right) => left.title.localeCompare(right.title)
          const workspaceRows = matching.filter(prompt => prompt.scope === 'workspace').sort(byTitle)
          const globalRows = matching.filter(prompt => prompt.scope === 'global').sort(byTitle)
          const knowsWorkspace = path => workspaces.some(workspace => normalizePath(workspace.path) === normalizePath(path))

          React.useEffect(() => {
            if (focusToken === 0 || titleRef.current === null) return
            titleRef.current.focus()
          }, [focusToken])

          React.useEffect(() => {
            if (confirming !== null && confirmRef.current !== null) confirmRef.current.focus()
          }, [confirming])

          React.useEffect(() => {
            if (editing === null && wasEditing.current && addRef.current !== null) addRef.current.focus()
            wasEditing.current = editing !== null
          }, [editing])

          React.useEffect(() => {
            if (wasConfirming.current !== null && confirming === null && searchRef.current !== null) searchRef.current.focus()
            wasConfirming.current = confirming
          }, [confirming])

          const update = patch => {
            setEditing(current => current === null ? current : { ...current, ...patch })
            setFieldErrors(current => {
              const next = { ...current }
              if ('title' in patch) delete next.title
              if ('text' in patch) delete next.text
              if ('scope' in patch || 'workspace' in patch) delete next.workspace
              return next
            })
          }

          const startAdd = () => {
            setError(null)
            setFieldErrors({})
            setConfirming(null)
            setEditing({
              id: null,
              title: '',
              text: '',
              scope: 'global',
              workspace: workspaces[0]?.path ?? '',
              insertion: 'cursor',
              revision: view.revision,
              updatedAt: '',
            })
            setFocusToken(token => token + 1)
          }

          const startEdit = prompt => {
            setError(null)
            setFieldErrors({})
            setConfirming(null)
            setEditing({
              id: prompt.id,
              title: prompt.title,
              text: prompt.text,
              scope: prompt.scope,
              workspace: prompt.workspace,
              insertion: insertionOf(prompt),
              revision: view.revision,
              updatedAt: prompt.updatedAt ?? '',
            })
            setFocusToken(token => token + 1)
          }

          const cancelEdit = () => {
            setEditing(null)
            setError(null)
            setFieldErrors({})
          }

          const validate = () => {
            const title = editing.title.trim()
            const errors = {}
            if (title === '') errors.title = t('errTitle')
            else if (title.length > MAX_TITLE) errors.title = t('errTitleLength')
            if (editing.text.trim() === '') errors.text = t('errText')
            else if (editing.text.length > MAX_TEXT) errors.text = t('errTextLength')
            if (editing.scope === 'workspace') {
              if (editing.workspace === '') errors.workspace = t('errWorkspace')
              else if (workspacesReady && !knowsWorkspace(editing.workspace)) errors.workspace = t('workspaceMissing')
            }
            if (editing.id === null) {
              const workspace = editing.scope === 'global' ? '' : editing.workspace
              if (stored.some(prompt => prompt.scope === editing.scope
                && normalizePath(prompt.workspace) === normalizePath(workspace)
                && prompt.title.toLowerCase() === title.toLowerCase())) {
                errors.title = t('errDuplicate')
              }
            }
            return errors
          }

          const write = async (next, revision) => {
            try {
              const response = await ctx.remote.settings.mutate(
                ENTRY_ID,
                [{ op: 'set', path: ['prompts'], value: next }],
                revision,
              )
              if (!response.ok) {
                return {
                  accepted: false,
                  conflict: response.error?.code === 'settings/conflict',
                  message: response.error?.message ?? null,
                }
              }
              const namespace = response.value
              setView(current => ({
                status: 'ready',
                prompts: Array.isArray(namespace?.value?.prompts) ? namespace.value.prompts : next,
                insertPrompt: current.insertPrompt,
                optimizePrompt: current.optimizePrompt,
                revision: namespace?.revision ?? current.revision,
                writable: current.writable,
                error: null,
              }))
              return { accepted: true, conflict: false, message: null }
            } catch (reason) {
              return {
                accepted: false,
                conflict: false,
                message: reason instanceof Error ? reason.message : String(reason),
              }
            }
          }

          const save = async () => {
            if (editing === null || saving) return
            const errors = validate()
            if (errors.title !== undefined || errors.text !== undefined || errors.workspace !== undefined) {
              setFieldErrors(errors)
              setError(null)
              return
            }
            if (editing.id === null && raw.length >= MAX_PROMPTS) {
              setError(t('errLimit'))
              return
            }
            const title = editing.title.trim()
            const text = editing.text
            const scope = editing.scope
            const workspace = scope === 'global' ? '' : editing.workspace
            const saved = {
              id: editing.id ?? newId(),
              title,
              text,
              scope,
              workspace,
              insertion: normalizeInsertion(editing.insertion),
              updatedAt: new Date().toISOString(),
            }
            if (editing.id !== null) {
              const current = raw.find(prompt => isStoredPrompt(prompt) && prompt.id === editing.id)
              if (current === undefined || (current.updatedAt ?? '') !== (editing.updatedAt ?? '')) {
                setError(t('errConflict'))
                void refresh()
                return
              }
            }
            const next = editing.id === null
              ? [...raw, saved]
              : raw.map(prompt => isStoredPrompt(prompt) && prompt.id === editing.id ? saved : prompt)
            setSaving(true)
            setError(null)
            setFieldErrors({})
            const result = await write(next, editing.revision)
            setSaving(false)
            if (result.accepted) {
              setEditing(null)
              setQuery('')
              return
            }
            if (result.conflict) {
              const revision = await readRevision()
              setEditing(current => current === null ? current : { ...current, revision })
              setError(t('errConflict'))
              return
            }
            setError(result.message ?? t('errSave'))
          }

          const remove = async id => {
            if (saving) return
            setSaving(true)
            setError(null)
            const next = raw.filter(prompt => !isStoredPrompt(prompt) || prompt.id !== id)
            const result = await write(next, view.revision)
            setSaving(false)
            setConfirming(null)
            if (!result.accepted) {
              if (result.conflict) void refresh()
              setError(result.conflict
                ? t('errConflict')
                : (result.message ?? t('errSave')))
            }
          }

          /**
           * One switch writes one volatile flag (`insertPrompt` /
           * `optimizePrompt`) through the same settings namespace the prompt
           * list uses; the document-updated event then flips the composer
           * buttons through the feature store.
           */
          const toggleFeature = async (key, value) => {
            if (saving) return
            setSaving(true)
            setError(null)
            try {
              const response = await ctx.remote.settings.mutate(
                ENTRY_ID,
                [{ op: 'set', path: [key], value }],
                view.revision,
              )
              if (!response.ok) {
                if (response.error?.code === 'settings/conflict') {
                  void refresh()
                  setError(t('errConflict'))
                } else {
                  setError(response.error?.message ?? t('errSave'))
                }
                return
              }
              setView(current => ({
                ...current,
                [key]: value,
                revision: response.value?.revision ?? current.revision,
              }))
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : String(reason))
            } finally {
              setSaving(false)
            }
          }

          const featureRow = (key, labelKey, hintKey) => h('div', {
            key,
            className: 'dsh-mm-prompt-featureRow',
          },
          h('div', { className: 'dsh-mm-prompt-featureText' },
            h('div', { className: 'dsh-mm-prompt-featureLabel' }, t(labelKey)),
            h('div', { className: 'dsh-mm-prompt-pageHint' }, t(hintKey))),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': view[key] === true,
            'aria-label': t(labelKey),
            className: 'dsh-mm-prompt-switch',
            disabled: saving || !writable,
            onClick: () => { void toggleFeature(key, view[key] !== true) },
          }, h('span', { className: 'dsh-mm-prompt-switchThumb' })))

          const featuresSection = h('div', { className: 'dsh-mm-prompt-group' },
            h('div', { className: 'dsh-mm-prompt-groupTitle' }, t('featuresTitle')),
            h('div', { className: 'dsh-mm-prompt-featureList' },
              featureRow('insertPrompt', 'featureInsertLabel', 'featureInsertHint'),
              featureRow('optimizePrompt', 'featureOptimizeLabel', 'featureOptimizeHint')))

          const row = prompt => {
            const confirmingThis = confirming === prompt.id
            return h('div', {
              key: prompt.id,
              className: 'dsh-mm-prompt-row',
              onKeyDown: event => {
                if (confirmingThis && event.key === 'Escape') {
                  event.stopPropagation()
                  setConfirming(null)
                }
              },
            },
            h('div', { className: 'dsh-mm-prompt-rowMain' },
              h('div', { className: 'dsh-mm-prompt-rowTitle' }, prompt.title),
              confirmingThis
                ? h('div', { className: 'dsh-mm-prompt-rowMeta' }, t('confirmDelete'))
                : h(React.Fragment, null,
                  h('div', { className: 'dsh-mm-prompt-rowMeta' },
                    prompt.scope === 'global'
                      ? t('globalGroup')
                      : `${t('scopeWorkspace')} · ${workspaceTitleOf(workspaces, prompt.workspace)}`
                        + (knowsWorkspace(prompt.workspace) ? '' : ` · ${t('workspaceOrphan')}`),
                    ` · ${t('insertionLabel')}: ${t(INSERTION_LABELS[insertionOf(prompt)])}`),
                  h('div', { className: 'dsh-mm-prompt-rowPreview' }, previewOf(prompt.text, 180)))),
            h('div', { className: 'dsh-mm-prompt-rowActions' },
              confirmingThis
                ? [
                  h('button', {
                    key: 'yes',
                    ref: confirmRef,
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton dsh-mm-prompt-danger',
                    disabled: saving || !writable,
                    onClick: () => { void remove(prompt.id) },
                  }, t('delete')),
                  h('button', {
                    key: 'no',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton',
                    disabled: saving,
                    onClick: () => { setConfirming(null) },
                  }, t('cancel')),
                ]
                : [
                  h('button', {
                    key: 'edit',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton',
                    disabled: saving || !writable,
                    onClick: () => { startEdit(prompt) },
                  }, t('edit')),
                  h('button', {
                    key: 'delete',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton dsh-mm-prompt-danger',
                    disabled: saving || !writable,
                    onClick: () => { setConfirming(prompt.id) },
                  }, t('delete')),
                ]))
          }

          const group = (label, rows) => rows.length === 0 ? null : h('div', { className: 'dsh-mm-prompt-group' },
            h('div', { className: 'dsh-mm-prompt-groupTitle' }, `${label} (${rows.length})`),
            rows.map(row))

          const fieldError = (key, id) => fieldErrors[key] === undefined
            ? null
            : h('div', { className: 'dsh-mm-prompt-error', id }, fieldErrors[key])

          // The editor subtrees are built lazily: `editing` is null whenever the
          // list view is shown, so dereferencing it here would throw on the
          // first render and the slot boundary would replace the page with an
          // empty node (a white page).
          const scopeField = () => h('div', { className: 'dsh-mm-prompt-field' },
            h('span', { className: 'dsh-mm-prompt-label', id: 'dsh-mm-prompt-scope-label' }, t('scopeLabel')),
            h('div', {
              className: 'dsh-mm-prompt-segmented',
              role: 'group',
              'aria-labelledby': 'dsh-mm-prompt-scope-label',
            },
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': editing.scope === 'global',
              disabled: saving,
              onClick: () => { update({ scope: 'global' }) },
            }, t('globalGroup')),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': editing.scope === 'workspace',
              disabled: saving || !workspacesReady || workspaces.length === 0,
              onClick: () => {
                update({
                  scope: 'workspace',
                  workspace: editing.workspace === '' ? (workspaces[0]?.path ?? '') : editing.workspace,
                })
              },
            }, t('scopeWorkspace'))))

          const workspaceField = () => editing.scope !== 'workspace' ? null : h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-workspace' }, t('workspaceLabel')),
            h('select', {
              id: 'dsh-mm-prompt-workspace',
              className: 'dsh-mm-prompt-select',
              value: editing.workspace,
              disabled: saving || !workspacesReady || workspaces.length === 0,
              'aria-invalid': fieldErrors.workspace !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.workspace !== undefined ? 'dsh-mm-prompt-workspace-error' : undefined,
              onChange: event => { update({ workspace: event.target.value }) },
            },
            h('option', { value: '' }, t('workspacePlaceholder')),
            editing.workspace !== '' && !knowsWorkspace(editing.workspace)
              ? h('option', { value: editing.workspace }, `${editing.workspace} · ${t('workspaceOrphan')}`)
              : null,
            workspaces.map(workspace => h('option', {
              key: workspace.workspaceId,
              value: workspace.path,
            }, workspace.title))),
            workspacesFailed
              ? h('div', { className: 'dsh-mm-prompt-error' }, t('workspacesUnavailable'))
              : !workspacesReady
                ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('loadingWorkspaces'))
                : workspaces.length === 0
                  ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('noWorkspaces'))
                  : null,
            fieldError('workspace', 'dsh-mm-prompt-workspace-error'))

          // Each prompt carries its own position; the editor offers it beside the
          // scope so a saved prompt can be retargeted later.
          const insertionField = () => h('div', { className: 'dsh-mm-prompt-field' },
            h('span', {
              className: 'dsh-mm-prompt-label',
              id: 'dsh-mm-prompt-insertion-label',
            }, t('insertionLabel')),
            h('div', {
              className: 'dsh-mm-prompt-segmented',
              role: 'group',
              'aria-labelledby': 'dsh-mm-prompt-insertion-label',
            },
            INSERTION_MODES.map(mode => h('button', {
              key: mode,
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': normalizeInsertion(editing.insertion) === mode,
              disabled: saving,
              onClick: () => { update({ insertion: mode }) },
            }, t(INSERTION_LABELS[mode])))),
            h('p', { className: 'dsh-mm-prompt-pageHint' }, t('insertionHint')))

          const editor = editing === null ? null : h('div', {
            className: 'dsh-mm-prompt-editor',
            onKeyDown: event => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                cancelEdit()
              }
            },
          },
          h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-title' }, t('titleLabel')),
            h('input', {
              id: 'dsh-mm-prompt-title',
              ref: titleRef,
              className: 'dsh-mm-prompt-input',
              value: editing.title,
              disabled: saving,
              maxLength: MAX_TITLE,
              placeholder: t('titleLabel'),
              'aria-invalid': fieldErrors.title !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.title !== undefined ? 'dsh-mm-prompt-title-error' : undefined,
              onChange: event => { update({ title: event.target.value }) },
            }),
            fieldError('title', 'dsh-mm-prompt-title-error')),
          scopeField(),
          workspaceField(),
          insertionField(),
          h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-body' }, t('textLabel')),
            h('textarea', {
              id: 'dsh-mm-prompt-body',
              className: 'dsh-mm-prompt-textarea',
              rows: 6,
              value: editing.text,
              disabled: saving,
              maxLength: MAX_TEXT,
              'aria-invalid': fieldErrors.text !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.text !== undefined ? 'dsh-mm-prompt-text-error' : undefined,
              onChange: event => { update({ text: event.target.value }) },
            }),
            fieldError('text', 'dsh-mm-prompt-text-error')),
          error === null ? null : h('div', { className: 'dsh-mm-prompt-error', role: 'alert' }, error),
          h('div', { className: 'dsh-mm-prompt-editorActions' },
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-secondary',
              disabled: saving,
              onClick: cancelEdit,
            }, t('cancel')),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-primary',
              disabled: saving || !writable,
              onClick: () => { void save() },
            }, saving ? t('saving') : t('save'))))

          const head = h('div', { className: 'dsh-mm-prompt-pageHead' },
            showTitle
              ? h('div', { className: 'dsh-mm-prompt-pageHeadText' },
                h('h2', { className: 'dsh-mm-prompt-pageTitle' }, t('pageTitle')),
                h('p', { className: 'dsh-mm-prompt-pageHint' }, t('pageHint')))
              : null,
            editing === null
              ? h('button', {
                ref: addRef,
                type: 'button',
                className: 'dsh-mm-prompt-primary',
                disabled: saving || !writable,
                onClick: startAdd,
              }, t('add'))
              : null)

          if (view.status === 'loading') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' }, t('loadingConfig')))
          }
          if (view.status === 'unavailable') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' }, t('unavailable')))
          }
          if (view.status === 'error') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' },
                h('div', null, view.error ?? t('unavailable')),
                h('button', {
                  type: 'button',
                  className: 'dsh-mm-prompt-secondary',
                  onClick: () => {
                    setView(current => ({ ...current, status: 'loading' }))
                    void refresh()
                  },
                }, t('retry'))))
          }

          const body = editing !== null
            ? editor
            : h(React.Fragment, null,
              featuresSection,
              h('div', { className: 'dsh-mm-prompt-toolbar' },
                h('input', {
                  ref: searchRef,
                  className: 'dsh-mm-prompt-search',
                  type: 'search',
                  value: query,
                  placeholder: t('searchPlaceholder'),
                  'aria-label': t('searchPlaceholder'),
                  onChange: event => { setQuery(event.target.value) },
                })),
              !writable ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('readOnly')) : null,
              error === null ? null : h('div', { className: 'dsh-mm-prompt-error', role: 'alert' }, error),
              matching.length === 0
                ? h('div', { className: 'dsh-mm-prompt-empty' }, needle === '' ? t('empty') : t('noResults'))
                : h(React.Fragment, null,
                  group(t('workspacePrompts'), workspaceRows),
                  group(t('globalPrompts'), globalRows)))

          return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head, body)
        }

        // A first-class Settings section beside General, so prompt CRUD does
        // not hide behind the Built-in plugins inventory tab.
        ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'dsh-mm-prompt',
          order: 5,
          label: () => t('pageTitle'),
          locale: NS,
        }, PromptSettingsPage)), 'dsh-mm-prompt: settings section')
      },
    }
  },
})
