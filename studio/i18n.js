"use strict";
// Translation columns match languages. Russian is the source language.
const languages = ["en", "es", "fr", "de", "pt", "zh"];
// prettier-ignore
const messages = {
  "Создать": ["New", "Nuevo", "Nouveau", "Neu", "Novo", "新建"],
  "Открыть": ["Open", "Abrir", "Ouvrir", "Öffnen", "Abrir", "打开"],
  "Команды": ["Commands", "Comandos", "Commandes", "Befehle", "Comandos", "命令"],
  "Черновики": ["Drafts", "Borradores", "Brouillons", "Entwürfe", "Rascunhos", "草稿"],
  "Сохранить": ["Save", "Guardar", "Enregistrer", "Speichern", "Salvar", "保存"],
  "Экспорт": ["Export", "Exportar", "Exporter", "Exportieren", "Exportar", "导出"],
  "Слои": ["Layers", "Capas", "Calques", "Ebenen", "Camadas", "图层"],
  "Выше": ["Move up", "Subir", "Monter", "Höher", "Subir", "上移"],
  "Ниже": ["Move down", "Bajar", "Descendre", "Tiefer", "Descer", "下移"],
  "Код": ["Code", "Código", "Code", "Code", "Código", "代码"],
  "Отменить": ["Cancel", "Cancelar", "Annuler", "Abbrechen", "Cancelar", "取消"],
  "Обновить все копии": ["Update all copies", "Actualizar copias", "Actualiser les copies", "Kopien aktualisieren", "Atualizar cópias", "更新全部副本"],
  "Вписать": ["Fit", "Ajustar", "Adapter", "Einpassen", "Ajustar", "适应窗口"],
  "Подготовка холста…": ["Preparing canvas…", "Preparando lienzo…", "Préparation du canevas…", "Arbeitsfläche wird geladen…", "Preparando tela…", "正在准备画布…"],
  "Свойства": ["Properties", "Propiedades", "Propriétés", "Eigenschaften", "Propriedades", "属性"],
  "Холст": ["Canvas", "Lienzo", "Canevas", "Fläche", "Tela", "画布"],
  "Восстановление проектов": ["Recover projects", "Recuperar proyectos", "Récupérer les projets", "Projekte wiederherstellen", "Recuperar projetos", "恢复项目"],
  "Закрыть": ["Close", "Cerrar", "Fermer", "Schließen", "Fechar", "关闭"],
  "Последние 10 проектов на этом компьютере. Открытие создаёт отдельную копию.": ["Last 10 projects on this computer. Opening a draft creates a copy.", "Los 10 últimos proyectos de este equipo. Al abrir un borrador se crea una copia.", "Les 10 derniers projets sur cet appareil. Ouvrir un brouillon crée une copie.", "Die letzten 10 Projekte auf diesem Gerät. Beim Öffnen entsteht eine Kopie.", "Últimos 10 projetos neste computador. Abrir um rascunho cria uma cópia.", "此设备上最近的 10 个项目。打开草稿会创建副本。"],
  "Галерея фильтров": ["Filter gallery", "Galería de filtros", "Galerie de filtres", "Filtergalerie", "Galeria de filtros", "滤镜库"],
  "До / после": ["Before / After", "Antes / Después", "Avant / Après", "Vorher / Nachher", "Antes / Depois", "前后对比"],
  "Отмена": ["Cancel", "Cancelar", "Annuler", "Abbrechen", "Cancelar", "取消"],
  "Применить": ["Apply", "Aplicar", "Appliquer", "Anwenden", "Aplicar", "应用"],
  "Исходный код проекта": ["Project source", "Código del proyecto", "Source du projet", "Projektquelle", "Código do projeto", "项目源码"],
  "История и снимки": ["History & snapshots", "Historial y capturas", "Historique et instantanés", "Verlauf und Schnappschüsse", "Histórico e capturas", "历史记录与快照"],
  "Снимок": ["Snapshot", "Captura", "Instantané", "Schnappschuss", "Captura", "快照"],
  "Серия макетов": ["Batch designs", "Diseños en lote", "Série de visuels", "Designserie", "Lote de designs", "批量设计"],
  "Скачать ZIP": ["Download ZIP", "Descargar ZIP", "Télécharger ZIP", "ZIP laden", "Baixar ZIP", "下载 ZIP"],
  "Одна строка на макет. Имена текстовых слоёв в первой строке. Разделитель — точка с запятой.": ["One design per row. Put text layer names in the first row. Use semicolons as separators.", "Un diseño por fila. Nombres de capas de texto en la primera fila, separados por punto y coma.", "Un visuel par ligne. Noms des calques de texte en première ligne, séparés par des points-virgules.", "Ein Design pro Zeile. Namen der Textebenen in der ersten Zeile mit Semikolon trennen.", "Um design por linha. Nomes das camadas de texto na primeira linha, separados por ponto e vírgula.", "每行一个设计。首行填写文本图层名称，用分号分隔。"],
  "Поиск команд Ctrl+K": ["Find commands Ctrl+K", "Buscar comandos Ctrl+K", "Rechercher Ctrl+K", "Befehle suchen Ctrl+K", "Buscar comandos Ctrl+K", "搜索命令 Ctrl+K"],
  "Автосохранение и восстановление": ["Autosave and recovery", "Autoguardado y recuperación", "Sauvegarde et récupération", "Autospeichern und Wiederherstellen", "Salvamento e recuperação", "自动保存和恢复"],
  "Формат экспорта": ["Export format", "Formato de exportación", "Format d’export", "Exportformat", "Formato de exportação", "导出格式"],
  "Дублировать": ["Duplicate", "Duplicar", "Dupliquer", "Duplizieren", "Duplicar", "复制图层"],
  "Удалить": ["Delete", "Eliminar", "Supprimer", "Löschen", "Excluir", "删除"],
  "Поиск слоя": ["Search layers", "Buscar capas", "Chercher un calque", "Ebenen suchen", "Buscar camadas", "搜索图层"],
  "Сгруппировать отмеченные слои": ["Group selected layers", "Agrupar capas seleccionadas", "Grouper les calques", "Ebenen gruppieren", "Agrupar camadas selecionadas", "编组选中图层"],
  "Отменить Ctrl+Z": ["Undo Ctrl+Z", "Deshacer Ctrl+Z", "Annuler Ctrl+Z", "Rückgängig Ctrl+Z", "Desfazer Ctrl+Z", "撤销 Ctrl+Z"],
  "Вернуть Ctrl+Y": ["Redo Ctrl+Y", "Rehacer Ctrl+Y", "Rétablir Ctrl+Y", "Wiederholen Ctrl+Y", "Refazer Ctrl+Y", "重做 Ctrl+Y"],
  "Переместить выбранный слой (V)": ["Move selected layer (V)", "Mover capa (V)", "Déplacer le calque (V)", "Ebene verschieben (V)", "Mover camada (V)", "移动所选图层 (V)"],
  "Кисть (B)": ["Brush (B)", "Pincel (B)", "Pinceau (B)", "Pinsel (B)", "Pincel (B)", "画笔 (B)"],
  "Текст (T)": ["Text (T)", "Texto (T)", "Texte (T)", "Text (T)", "Texto (T)", "文字 (T)"],
  "Прямоугольник (R)": ["Rectangle (R)", "Rectángulo (R)", "Rectangle (R)", "Rechteck (R)", "Retângulo (R)", "矩形 (R)"],
  "Эллипс (O)": ["Ellipse (O)", "Elipse (O)", "Ellipse (O)", "Ellipse (O)", "Elipse (O)", "椭圆 (O)"],
  "Добавить изображение": ["Place image", "Colocar imagen", "Importer une image", "Bild einfügen", "Inserir imagem", "置入图片"],
  "Редактор исходного кода": ["Edit source", "Editar código", "Modifier le code", "Code bearbeiten", "Editar código", "编辑源码"],
  "Исходный размер": ["Actual size", "Tamaño real", "Taille réelle", "Originalgröße", "Tamanho real", "实际大小"],
  "Уменьшить": ["Zoom out", "Alejar", "Zoom arrière", "Verkleinern", "Reduzir", "缩小"],
  "Увеличить": ["Zoom in", "Acercar", "Zoom avant", "Vergrößern", "Ampliar", "放大"],
  "Предпросмотр": ["Preview", "Vista previa", "Aperçu", "Vorschau", "Prévia", "预览"],
  "Поиск инструмента или команды…": ["Find a tool or command…", "Buscar herramienta o comando…", "Chercher un outil ou une commande…", "Werkzeug oder Befehl suchen…", "Buscar ferramenta ou comando…", "搜索工具或命令…"],
  "Нет endobject": ["Missing endobject", "Falta endobject", "endobject manquant", "endobject fehlt", "Falta endobject", "缺少 endobject"],
  "Рендеринг…": ["Rendering…", "Renderizando…", "Rendu…", "Rendern…", "Renderizando…", "正在渲染…"],
  "Показать": ["Show", "Mostrar", "Afficher", "Anzeigen", "Mostrar", "显示"],
  "Скрыть": ["Hide", "Ocultar", "Masquer", "Ausblenden", "Ocultar", "隐藏"],
  "Цвет": ["Color", "Color", "Couleur", "Farbe", "Cor", "颜色"],
  "Диаметр, px": ["Diameter, px", "Diámetro, px", "Diamètre, px", "Durchmesser, px", "Diâmetro, px", "直径，px"],
  "Размер холста": ["Canvas size", "Tamaño del lienzo", "Taille du canevas", "Arbeitsfläche", "Tamanho da tela", "画布大小"],
  "Ширина": ["Width", "Ancho", "Largeur", "Breite", "Largura", "宽度"],
  "Высота": ["Height", "Alto", "Hauteur", "Höhe", "Altura", "高度"],
  "Слой": ["Layer", "Capa", "Calque", "Ebene", "Camada", "图层"],
  "Название": ["Name", "Nombre", "Nom", "Name", "Nome", "名称"],
  "Текст": ["Text", "Texto", "Texte", "Text", "Texto", "文字"],
  "Размер": ["Size", "Tamaño", "Taille", "Größe", "Tamanho", "大小"],
  "Интервал": ["Tracking", "Espaciado", "Approche", "Laufweite", "Espaçamento", "字距"],
  "Межстрочный, %": ["Line height, %", "Interlineado, %", "Interligne, %", "Zeilenhöhe, %", "Entrelinha, %", "行高，%"],
  "Гарнитура": ["Typeface", "Fuente", "Police", "Schriftart", "Fonte", "字体"],
  "Начертание": ["Weight", "Peso", "Graisse", "Stärke", "Peso", "字重"],
  "По краю": ["Alignment", "Alineación", "Alignement", "Ausrichtung", "Alinhamento", "对齐"],
  "По вертикали": ["Vertical", "Vertical", "Vertical", "Vertikal", "Vertical", "垂直对齐"],
  "Наклон, %": ["Slant, %", "Inclinación, %", "Inclinaison, %", "Neigung, %", "Inclinação, %", "倾斜，%"],
  "Ширина, %": ["Width, %", "Ancho, %", "Largeur, %", "Breite, %", "Largura, %", "宽度，%"],
  "Между словами": ["Word spacing", "Entre palabras", "Espace mots", "Wortabstand", "Entre palavras", "词间距"],
  "Базовая линия": ["Baseline", "Línea base", "Ligne de base", "Grundlinie", "Linha de base", "基线"],
  "Изгиб, px": ["Bend, px", "Curva, px", "Courbe, px", "Biegung, px", "Curva, px", "弯曲，px"],
  "Линия": ["Decoration", "Decoración", "Décoration", "Dekoration", "Decoração", "装饰"],
  "Кернинг · позиция,сдвиг (1,-3 4,2)": ["Kerning · position,shift (1,-3 4,2)", "Kerning · posición,ajuste (1,-3 4,2)", "Crénage · position,décalage (1,-3 4,2)", "Kerning · Stelle,Versatz (1,-3 4,2)", "Kerning · posição,ajuste (1,-3 4,2)", "字偶距 · 位置,偏移 (1,-3 4,2)"],
  "Положение и размер": ["Position & size", "Posición y tamaño", "Position et taille", "Position und Größe", "Posição e tamanho", "位置与大小"],
  "Поворот, °": ["Rotation, °", "Rotación, °", "Rotation, °", "Drehung, °", "Rotação, °", "旋转，°"],
  "Оформление": ["Appearance", "Aspecto", "Aspect", "Aussehen", "Aparência", "外观"],
  "Градиент до · #RRGGBB": ["Gradient end · #RRGGBB", "Fin de degradado · #RRGGBB", "Fin du dégradé · #RRGGBB", "Verlaufsende · #RRGGBB", "Fim do degradê · #RRGGBB", "渐变终点 · #RRGGBB"],
  "Направление": ["Direction", "Dirección", "Direction", "Richtung", "Direção", "方向"],
  "Обводка": ["Stroke", "Trazo", "Contour", "Kontur", "Traço", "描边"],
  "Скругление": ["Corners", "Esquinas", "Coins", "Ecken", "Cantos", "圆角"],
  "Кисть": ["Brush", "Pincel", "Pinceau", "Pinsel", "Pincel", "画笔"],
  "Непрозр., %": ["Opacity, %", "Opacidad, %", "Opacité, %", "Deckkraft, %", "Opacidade, %", "不透明度，%"],
  "Наложение": ["Blend mode", "Fusión", "Fusion", "Mischmodus", "Mesclagem", "混合模式"],
  "Эффекты": ["Effects", "Efectos", "Effets", "Effekte", "Efeitos", "效果"],
  "Размытие": ["Blur", "Desenfoque", "Flou", "Weichzeichnen", "Desfoque", "模糊"],
  "Зерно": ["Grain", "Grano", "Grain", "Körnung", "Grão", "颗粒"],
  "Яркость": ["Brightness", "Brillo", "Luminosité", "Helligkeit", "Brilho", "亮度"],
  "Контраст": ["Contrast", "Contraste", "Contraste", "Kontrast", "Contraste", "对比度"],
  "Насыщенность": ["Saturation", "Saturación", "Saturation", "Sättigung", "Saturação", "饱和度"],
  "Отразить": ["Flip", "Voltear", "Retourner", "Spiegeln", "Inverter eixo", "翻转"],
  "Тень · X Y радиус #RRGGBBAA": ["Shadow · X Y radius #RRGGBBAA", "Sombra · X Y radio #RRGGBBAA", "Ombre · X Y rayon #RRGGBBAA", "Schatten · X Y Radius #RRGGBBAA", "Sombra · X Y raio #RRGGBBAA", "阴影 · X Y 半径 #RRGGBBAA"],
  "Маска · ellipse X Y W H": ["Mask · ellipse X Y W H", "Máscara · ellipse X Y W H", "Masque · ellipse X Y W H", "Maske · ellipse X Y W H", "Máscara · ellipse X Y W H", "蒙版 · ellipse X Y W H"],
  "Растушёвка": ["Feather", "Calado", "Contour progressif", "Weiche Kante", "Difusão", "羽化"],
  "Инверсия": ["Invert", "Invertir", "Inverser", "Umkehren", "Inverter", "反相"],
  "Прямоугольник": ["Rectangle", "Rectángulo", "Rectangle", "Rechteck", "Retângulo", "矩形"],
  "Эллипс": ["Ellipse", "Elipse", "Ellipse", "Ellipse", "Elipse", "椭圆"],
  "Изображение": ["Image", "Imagen", "Image", "Bild", "Imagem", "图片"],
  "Новый текст": ["New text", "Texto nuevo", "Nouveau texte", "Neuer Text", "Novo texto", "新文字"],
  "Готово ·": ["Done ·", "Listo ·", "Terminé ·", "Fertig ·", "Pronto ·", "完成 ·"],
  "Сначала завершите редактирование смарт-объекта": ["Finish editing the smart object first", "Termina de editar el objeto inteligente", "Terminez la modification de l’objet dynamique", "Erst Smartobjekt fertig bearbeiten", "Termine a edição do objeto inteligente", "请先完成智能对象编辑"],
  "Закрыть текущий проект без сохранения?": ["Close this project without saving?", "¿Cerrar sin guardar?", "Fermer sans enregistrer ?", "Ohne Speichern schließen?", "Fechar sem salvar?", "关闭项目而不保存？"],
  "Ширина и высота в пикселях": ["Width and height in pixels", "Ancho y alto en píxeles", "Largeur et hauteur en pixels", "Breite und Höhe in Pixeln", "Largura e altura em pixels", "宽度和高度（像素）"],
  "Недопустимый размер": ["Invalid dimensions", "Dimensiones no válidas", "Dimensions incorrectes", "Ungültige Größe", "Dimensões inválidas", "尺寸无效"],
  "Фон": ["Background", "Fondo", "Fond", "Hintergrund", "Fundo", "背景"],
  "До 20 Мп": ["20 MP maximum", "Máximo 20 MP", "20 Mpx maximum", "Maximal 20 MP", "Máximo de 20 MP", "最多 2000 万像素"],
  "Импорт PSD…": ["Importing PSD…", "Importando PSD…", "Import PSD…", "PSD-Import…", "Importando PSD…", "正在导入 PSD…"],
  "Фото": ["Photo", "Foto", "Photo", "Foto", "Foto", "照片"],
  "Для правки узлов сбросьте деформацию и отражение либо редактируйте оригинал смарт-объекта": ["Reset distortion and flips or edit the smart object source to change nodes.", "Restablece deformaciones y reflejos o edita el objeto original.", "Réinitialisez les déformations et symétries ou modifiez l’original.", "Verformung und Spiegelung zurücksetzen oder Original bearbeiten.", "Redefina deformações e reflexos ou edite o objeto original.", "重置变形和翻转，或编辑智能对象原稿以修改节点。"],
  "Контур": ["Path", "Trazado", "Tracé", "Pfad", "Caminho", "路径"],
  "Кисти": ["Brushes", "Pinceles", "Pinceaux", "Pinsel", "Pincéis", "画笔"],
  "Динамика": ["Dynamics", "Dinámica", "Dynamique", "Dynamik", "Dinâmica", "动态"],
  "Поток, %": ["Flow, %", "Flujo, %", "Flux, %", "Fluss, %", "Fluxo, %", "流量，%"],
  "Шаг, %": ["Spacing, %", "Espaciado, %", "Pas, %", "Abstand, %", "Espaçamento, %", "间距，%"],
  "Разброс, %": ["Scatter, %", "Dispersión, %", "Dispersion, %", "Streuung, %", "Dispersão, %", "散布，%"],
  "Разброс размера, %": ["Size jitter, %", "Variación, %", "Variation taille, %", "Größenvariation, %", "Variação, %", "大小抖动，%"],
  "Форма, %": ["Roundness, %", "Redondez, %", "Arrondi, %", "Rundheit, %", "Redondeza, %", "圆度，%"],
  "Угол, °": ["Angle, °", "Ángulo, °", "Angle, °", "Winkel, °", "Ângulo, °", "角度，°"],
  "Стабилизация, %": ["Stabilizer, %", "Estabilización, %", "Stabilisation, %", "Stabilisierung, %", "Estabilização, %", "稳定，%"],
  "Нажим пера": ["Pen pressure", "Presión", "Pression", "Stiftdruck", "Pressão da caneta", "笔压"],
  "Размер и поток": ["Size and flow", "Tamaño y flujo", "Taille et flux", "Größe und Fluss", "Tamanho e fluxo", "大小与流量"],
  "Выключен": ["Off", "Desactivada", "Désactivée", "Aus", "Desativada", "关闭"],
  "Контур Безье": ["Bézier path", "Curva Bézier", "Courbe de Bézier", "Bézierpfad", "Curva Bézier", "贝塞尔路径"],
  "Щелчок ставит узел. Потяните для изгиба. Alt разделяет ручки. Щелчок по началу замыкает контур.": ["Click to add a node. Drag for a curve. Alt splits handles. Click the first node to close.", "Clic para crear un nodo. Arrastra para curvar. Alt separa los controles. Clic en el inicio para cerrar.", "Cliquez pour ajouter un point. Glissez pour courber. Alt sépare les poignées. Cliquez au départ pour fermer.", "Klicken setzt Punkte. Ziehen erzeugt Kurven. Alt trennt Griffe. Startpunkt schließt den Pfad.", "Clique para inserir um nó. Arraste para curvar. Alt separa alças. Clique no início para fechar.", "单击添加节点，拖动创建曲线。Alt 可分离手柄。单击起点闭合。"],
  "Новый контур": ["New path", "Nuevo trazado", "Nouveau tracé", "Neuer Pfad", "Novo caminho", "新路径"],
  "Разомкнуть": ["Open path", "Abrir trazado", "Ouvrir", "Pfad öffnen", "Abrir", "打开路径"],
  "Замкнуть": ["Close path", "Cerrar trazado", "Fermer", "Schließen", "Fechar", "闭合路径"],
  "Удалить узел": ["Delete node", "Borrar nodo", "Supprimer", "Punkt löschen", "Excluir nó", "删除节点"],
  "Угловой узел": ["Corner node", "Esquina", "Angle", "Eckpunkt", "Canto", "角点"],
  "Толщина, px": ["Thickness, px", "Grosor, px", "Épaisseur, px", "Stärke, px", "Espessura, px", "粗细，px"],
  "Заливка": ["Fill", "Relleno", "Remplissage", "Füllung", "Preenchimento", "填充"],
  "Готово ↵": ["Done ↵", "Listo ↵", "Terminé ↵", "Fertig ↵", "Pronto ↵", "完成 ↵"],
  "Нажмите на объект на холсте, чтобы выбрать слой. Для скрытых или заблокированных слоёв инструмент недоступен.": ["Click an object to select a visible, unlocked layer.", "Haz clic para seleccionar una capa visible sin bloqueo.", "Cliquez sur un calque visible et déverrouillé.", "Eine sichtbare, entsperrte Ebene anklicken.", "Clique para selecionar uma camada visível e desbloqueada.", "单击画布上的对象选择可见且未锁定的图层。"],
  "Режим": ["Mode", "Modo", "Mode", "Modus", "Modo", "模式"],
  "Сдвиг": ["Push", "Empujar", "Déplacer", "Schieben", "Empurrar", "推移"],
  "Вздутие": ["Bloat", "Inflar", "Dilatation", "Aufblasen", "Inflar", "膨胀"],
  "Сжатие": ["Pinch", "Contraer", "Contraction", "Zusammenziehen", "Contrair", "收缩"],
  "Скручивание": ["Twirl", "Remolino", "Tourbillon", "Strudel", "Girar", "旋转"],
  "Радиус, px": ["Radius, px", "Radio, px", "Rayon, px", "Radius, px", "Raio, px", "半径，px"],
  "Сила, %": ["Strength, %", "Fuerza, %", "Force, %", "Stärke, %", "Força, %", "强度，%"],
  "Проведите кистью по слою. Alt меняет направление. Ctrl Z отменяет мазок.": ["Drag to warp. Alt reverses direction. Ctrl Z undoes a stroke.", "Arrastra para deformar. Alt invierte. Ctrl Z deshace.", "Glissez pour déformer. Alt inverse. Ctrl Z annule.", "Ziehen verformt. Alt kehrt um. Ctrl Z macht den Strich rückgängig.", "Arraste para deformar. Alt inverte. Ctrl Z desfaz.", "在图层上拖动。Alt 反向，Ctrl Z 撤销笔触。"],
  "Сбросить": ["Reset", "Restablecer", "Réinitialiser", "Zurücksetzen", "Redefinir", "重置"],
  "Масштаб": ["Scale", "Escala", "Échelle", "Skalierung", "Escala", "缩放"],
  "Перспектива": ["Perspective", "Perspectiva", "Perspective", "Perspektive", "Perspectiva", "透视"],
  "Деформация по сетке": ["Mesh warp", "Deformar malla", "Déformation par grille", "Gitterverformung", "Deformação em malha", "网格变形"],
  "Перетащите внутренние узлы. Внешние границы закреплены.": ["Drag interior pins. The edges stay fixed.", "Mueve los nodos internos. Bordes fijos.", "Déplacez les points internes. Bords fixes.", "Innere Punkte ziehen. Ränder bleiben fest.", "Mova os pontos internos. Bordas fixas.", "拖动内部节点，边界保持固定。"],
  "Без сетки": ["Reset mesh", "Sin malla", "Sans grille", "Ohne Gitter", "Sem malha", "重置网格"],
  "Потяните рамку для сдвига, круг для поворота. Shift сохраняет пропорции, Alt перемещает один угол. Боковые маркеры меняют наклон и размер.": ["Drag the frame to move or the circle to rotate. Shift locks proportions. Alt moves one corner. Drag sides for shear and scale.", "Arrastra el marco para mover y el círculo para girar. Shift fija proporciones, Alt mueve una esquina. Usa los lados para inclinar o escalar.", "Glissez le cadre pour déplacer et le cercle pour pivoter. Shift fixe les proportions. Alt déplace un coin. Les côtés règlent taille et inclinaison.", "Rahmen verschiebt, Kreis dreht. Shift hält Proportionen. Alt bewegt eine Ecke. Seiten ändern Neigung und Größe.", "Arraste a moldura para mover e o círculo para girar. Shift fixa proporções. Alt move um canto. Laterais mudam tamanho e inclinação.", "拖动边框移动，拖动圆点旋转。Shift 保持比例，Alt 移动单个角点。侧边控制倾斜和缩放。"],
  "Мазок": ["Brush stroke", "Pincelada", "Coup de pinceau", "Pinselstrich", "Pincelada", "笔触"],
  "Жирный": ["Bold", "Negrita", "Gras", "Fett", "Negrito", "粗体"],
  "Обычный": ["Normal", "Normal", "Normal", "Normal", "Normal", "正常"],
  "Центр": ["Center", "Centro", "Centré", "Mitte", "Centro", "居中"],
  "Слева": ["Left", "Izquierda", "Gauche", "Links", "Esquerda", "左侧"],
  "Справа": ["Right", "Derecha", "Droite", "Rechts", "Direita", "右侧"],
  "Сверху": ["Top", "Arriba", "Haut", "Oben", "Topo", "顶部"],
  "Снизу": ["Bottom", "Abajo", "Bas", "Unten", "Base", "底部"],
  "По ширине": ["Justify", "Justificado", "Justifié", "Blocksatz", "Justificar", "两端对齐"],
  "Нет": ["None", "Ninguno", "Aucun", "Keine", "Nenhum", "无"],
  "Подчёрк.": ["Underline", "Subrayado", "Souligné", "Unterstrichen", "Sublinhado", "下划线"],
  "Зачёрк.": ["Strikeout", "Tachado", "Barré", "Durchgestrichen", "Tachado", "删除线"],
  "По X": ["Horizontal", "Horizontal", "Horizontal", "Horizontal", "Horizontal", "水平"],
  "По Y": ["Vertical", "Vertical", "Vertical", "Vertikal", "Vertical", "垂直"],
  "Диагональ": ["Diagonal", "Diagonal", "Diagonal", "Diagonal", "Diagonal", "对角线"],
  "Радиальный": ["Radial", "Radial", "Radial", "Radial", "Radial", "径向"],
  "Экран": ["Screen", "Trama", "Superposition", "Negativ multiplizieren", "Divisão clara", "滤色"],
  "Умножение": ["Multiply", "Multiplicar", "Produit", "Multiplizieren", "Multiplicar", "正片叠底"],
  "Перекрытие": ["Overlay", "Superponer", "Incrustation", "Ineinanderkopieren", "Sobrepor", "叠加"],
  "Светлее": ["Lighten", "Aclarar", "Éclaircir", "Aufhellen", "Clarear", "变亮"],
  "Темнее": ["Darken", "Oscurecer", "Assombrir", "Abdunkeln", "Escurecer", "变暗"],
  "Разница": ["Difference", "Diferencia", "Différence", "Differenz", "Diferença", "差值"],
  "Сложение": ["Add", "Añadir", "Addition", "Addieren", "Adicionar", "相加"],
  "Вычитание": ["Subtract", "Restar", "Soustraction", "Subtrahieren", "Subtrair", "减去"],
  "Деление": ["Divide", "Dividir", "Division", "Dividieren", "Dividir", "划分"],
  "Жёсткий свет": ["Hard light", "Luz fuerte", "Lumière crue", "Hartes Licht", "Luz direta", "强光"],
  "Мягкий свет": ["Soft light", "Luz suave", "Lumière douce", "Weiches Licht", "Luz suave", "柔光"],
  "Исключение": ["Exclusion", "Exclusión", "Exclusion", "Ausschluss", "Exclusão", "排除"],
  "Осветление": ["Color dodge", "Sobreexponer", "Densité couleur −", "Farbig abwedeln", "Subexposição", "颜色减淡"],
  "Затемнение": ["Color burn", "Subexponer", "Densité couleur +", "Farbig nachbelichten", "Superexposição", "颜色加深"],
  "Лин. затемнение": ["Linear burn", "Subexposición lineal", "Densité linéaire +", "Linear nachbelichten", "Superexposição linear", "线性加深"],
  "Линейный свет": ["Linear light", "Luz lineal", "Lumière linéaire", "Lineares Licht", "Luz linear", "线性光"],
  "Точечный свет": ["Pin light", "Luz focal", "Lumière ponctuelle", "Lichtpunkt", "Luz pontual", "点光"],
  "Жёсткий микс": ["Hard mix", "Mezcla definida", "Mélange maximal", "Hart mischen", "Mistura sólida", "实色混合"],
  "Фильтры": ["Filters", "Filtros", "Filtres", "Filter", "Filtros", "滤镜"],
  "Сохранено локально": ["Saved locally", "Guardado local", "Enregistré ici", "Lokal gespeichert", "Salvo localmente", "已保存到本地"],
  "Сохраняю…": ["Saving…", "Guardando…", "Enregistrement…", "Speichern…", "Salvando…", "保存中…"],
  "Сбой автосохранения": ["Autosave failed", "Error al guardar", "Échec de sauvegarde", "Speichern fehlgeschlagen", "Falha ao salvar", "自动保存失败"],
  "Восстановить ·": ["Recover ·", "Recuperar ·", "Récupérer ·", "Öffnen ·", "Recuperar ·", "恢复 ·"],
  "Не удалось открыть список проектов": ["Could not open project list", "No se pudo abrir la lista", "Liste des projets inaccessible", "Projektliste nicht verfügbar", "Erro ao abrir lista", "无法打开项目列表"],
  "Пока нет сохранённых изменений.": ["No saved changes yet.", "Aún no hay cambios guardados.", "Aucune modification enregistrée.", "Noch keine Änderungen gespeichert.", "Nenhuma alteração salva.", "还没有保存的更改。"],
  "КБ": ["KB", "KB", "Ko", "KB", "KB", "KB"],
  "Восстановить": ["Recover", "Recuperar", "Récupérer", "Öffnen", "Recuperar", "恢复"],
  "Удалить черновик": ["Delete draft", "Eliminar borrador", "Supprimer le brouillon", "Entwurf löschen", "Excluir rascunho", "删除草稿"],
  "Удалить локальный черновик «": ["Delete local draft «", "Eliminar borrador «", "Supprimer le brouillon «", "Entwurf löschen «", "Excluir rascunho «", "删除本地草稿 «"],
  "Выберите видимый незаблокированный слой основного проекта": ["Select a visible, unlocked layer in the main project.", "Elige una capa visible sin bloqueo en el proyecto.", "Sélectionnez un calque visible et déverrouillé du projet.", "Sichtbare, entsperrte Ebene im Hauptprojekt wählen.", "Selecione uma camada visível e desbloqueada no projeto.", "在主项目中选择可见且未锁定的图层。"],
  "Смарт-объект /": ["Smart object /", "Objeto inteligente /", "Objet dynamique /", "Smartobjekt /", "Objeto inteligente /", "智能对象 /"],
  "Хром": ["Chrome", "Cromo", "Chrome", "Chrom", "Cromo", "铬色"],
  "Плёнка": ["Film", "Película", "Film", "Film", "Filme", "胶片"],
  "Иней": ["Frost", "Escarcha", "Givre", "Frost", "Geada", "霜冻"],
  "Янтарь": ["Amber", "Ámbar", "Ambre", "Bernstein", "Âmbar", "琥珀"],
  "Комикс": ["Comic", "Cómic", "BD", "Comic", "Quadrinhos", "漫画"],
  "Эскиз": ["Sketch", "Boceto", "Croquis", "Skizze", "Esboço", "素描"],
  "Рельеф": ["Emboss", "Relieve", "Relief", "Relief", "Relevo", "浮雕"],
  "Сдвиг RGB": ["RGB shift", "Desfase RGB", "Décalage RVB", "RGB-Versatz", "Desvio RGB", "RGB 偏移"],
  "Растр": ["Halftone", "Semitono", "Trame", "Raster", "Retícula", "半调"],
  "Цианотипия": ["Cyanotype", "Cianotipo", "Cyanotype", "Cyanotypie", "Cianotipia", "蓝晒"],
  "Нуар": ["Noir", "Noir", "Noir", "Noir", "Noir", "黑白"],
  "Матовый": ["Matte", "Mate", "Mat", "Matt", "Fosco", "哑光"],
  "Дождитесь рендера": ["Wait for rendering to finish", "Espera a que termine el renderizado", "Attendez la fin du rendu", "Rendern abwarten", "Aguarde a renderização", "请等待渲染完成"],
  "Слой скрыт или заблокирован": ["Layer is hidden or locked", "Capa oculta o bloqueada", "Calque masqué ou verrouillé", "Ebene verborgen oder gesperrt", "Camada oculta ou bloqueada", "图层已隐藏或锁定"],
  "Максимум 12 фильтров на слой": ["Up to 12 filters per layer", "Hasta 12 filtros por capa", "12 filtres par calque maximum", "Maximal 12 Filter pro Ebene", "Até 12 filtros por camada", "每个图层最多 12 个滤镜"],
  "Предпросмотр…": ["Previewing…", "Vista previa…", "Aperçu…", "Vorschau…", "Prévia…", "预览中…"],
  "Весь проект · новый корректирующий слой": ["Entire project · new adjustment layer", "Proyecto completo · nueva capa de ajuste", "Projet entier · nouveau calque de réglage", "Gesamtes Projekt · neue Einstellungsebene", "Projeto inteiro · nova camada de ajuste", "整个项目 · 新调整图层"],
  "Интенсивность, %": ["Intensity, %", "Intensidad, %", "Intensité, %", "Intensität, %", "Intensidade, %", "强度，%"],
  "Палитра": ["Palette", "Paleta", "Palette", "Palette", "Paleta", "调色板"],
  "Изменить оригинал": ["Edit source", "Editar original", "Modifier l’original", "Original ändern", "Editar original", "编辑原稿"],
  "Смарт-объект": ["Smart object", "Objeto inteligente", "Objet dynamique", "Smartobjekt", "Objeto inteligente", "智能对象"],
  "Отделить": ["Unlink", "Separar", "Dissocier", "Ablösen", "Desvincular", "取消关联"],
  "Узлы": ["Nodes", "Nodos", "Points", "Punkte", "Nós", "节点"],
  "Трансформация": ["Transform", "Transformar", "Transformer", "Transformieren", "Transformar", "变换"],
  "Параметры мазка": ["Stroke settings", "Pincelada", "Réglages du trait", "Strichoptionen", "Opções de traço", "笔触设置"],
  "Жёсткость, %": ["Hardness, %", "Dureza, %", "Dureté, %", "Härte, %", "Dureza, %", "硬度，%"],
  "Фильтры слоя": ["Layer filters", "Filtros de capa", "Filtres du calque", "Ebenenfilter", "Filtros da camada", "图层滤镜"],
  "Удалить фильтр": ["Remove filter", "Quitar filtro", "Supprimer le filtre", "Filter entfernen", "Remover filtro", "删除滤镜"],
  "Перемещение": ["Move", "Mover", "Déplacer", "Verschieben", "Mover", "移动"],
  "Рука": ["Hand", "Mano", "Main", "Hand", "Mão", "抓手"],
  "Свободная трансформация": ["Free transform", "Transformación libre", "Transformation libre", "Frei transformieren", "Transformação livre", "自由变换"],
  "Пластика": ["Liquify", "Licuar", "Fluidité", "Verflüssigen", "Dissolver", "液化"],
  "Прямоугольное выделение": ["Rectangular selection", "Selección rectangular", "Sélection rectangulaire", "Rechteckauswahl", "Seleção retangular", "矩形选框"],
  "Овальное выделение": ["Elliptical selection", "Selección elíptica", "Sélection elliptique", "Ellipsenauswahl", "Seleção elíptica", "椭圆选框"],
  "Лассо": ["Lasso", "Lazo", "Lasso", "Lasso", "Laço", "套索"],
  "Волшебная палочка": ["Magic wand", "Varita mágica", "Baguette magique", "Zauberstab", "Varinha mágica", "魔棒"],
  "Кадрирование": ["Crop", "Recortar", "Recadrer", "Zuschneiden", "Cortar", "裁剪"],
  "Пипетка": ["Eyedropper", "Cuentagotas", "Pipette", "Pipette", "Conta-gotas", "吸管"],
  "Ластик": ["Eraser", "Borrador", "Gomme", "Radierer", "Borracha", "橡皮擦"],
  "Штамп": ["Clone stamp", "Tampón de clonar", "Tampon", "Kopierstempel", "Carimbo", "仿制图章"],
  "Восстанавливающая кисть": ["Healing brush", "Pincel corrector", "Correcteur", "Reparaturpinsel", "Pincel de recuperação", "修复画笔"],
  "Осветлитель": ["Dodge", "Sobreexponer", "Densité −", "Abwedler", "Subexposição", "减淡"],
  "Затемнитель": ["Burn", "Subexponer", "Densité +", "Nachbelichter", "Superexposição", "加深"],
  "Перо": ["Pen", "Pluma", "Plume", "Zeichenstift", "Caneta", "钢笔"],
  "Цвет кисти и заливки": ["Brush and fill color", "Color de pincel y relleno", "Couleur du pinceau et du fond", "Pinsel- und Füllfarbe", "Cor do pincel e do preenchimento", "画笔和填充颜色"],
  "Корректирующий слой": ["Adjustment layer", "Capa de ajuste", "Calque de réglage", "Einstellungsebene", "Camada de ajuste", "调整图层"],
  "Сетка и привязка": ["Grid and snapping", "Cuadrícula y ajuste", "Grille et magnétisme", "Raster und Ausrichten", "Grade e encaixe", "网格与吸附"],
  "Сравнить с исходником": ["Compare with original", "Comparar con el original", "Comparer à l’original", "Mit Original vergleichen", "Comparar com original", "与原图对比"],
  "Пустое выделение": ["Empty selection", "Selección vacía", "Sélection vide", "Leere Auswahl", "Seleção vazia", "选区为空"],
  "Фрагмент": ["Cutout", "Recorte", "Extrait", "Ausschnitt", "Recorte", "剪切图"],
  "Создайте маску до деформации слоя": ["Create the mask before warping the layer", "Crea la máscara antes de deformar la capa", "Créez le masque avant la déformation", "Maske vor der Verformung erstellen", "Crie a máscara antes de deformar a camada", "请在变形前创建蒙版"],
  "Сначала выберите слой и область": ["Select a layer and an area first", "Elige una capa y un área", "Sélectionnez un calque et une zone", "Ebene und Bereich auswählen", "Selecione uma camada e uma área", "请先选择图层和区域"],
  "Коррекция": ["Adjustment", "Ajuste", "Réglage", "Anpassung", "Ajuste", "调整"],
  "Источник выбран. Проведите по области ретуши.": ["Source set. Paint over the target.", "Origen definido. Pinta sobre el destino.", "Source définie. Peignez la cible.", "Quelle gesetzt. Über das Ziel malen.", "Origem definida. Pinte o destino.", "已选取源点。涂抹目标区域。"],
  "Выберите незаблокированный слой": ["Select an unlocked layer", "Elige una capa desbloqueada", "Choisissez un calque déverrouillé", "Entsperrte Ebene wählen", "Escolha uma camada desbloqueada", "选择未锁定的图层"],
  "Видимость группы": ["Group visibility", "Mostrar grupo", "Visibilité du groupe", "Gruppe anzeigen", "Mostrar grupo", "组可见性"],
  "Разгруппировать": ["Ungroup", "Desagrupar", "Dissocier", "Gruppierung lösen", "Desagrupar", "取消编组"],
  "Имя группы": ["Group name", "Nombre del grupo", "Nom du groupe", "Gruppenname", "Nome do grupo", "组名"],
  "Выберите слои с Shift": ["Shift-click to select layers", "Usa Shift para elegir capas", "Sélectionnez avec Shift", "Ebenen mit Shift auswählen", "Selecione camadas com Shift", "按住 Shift 选择图层"],
  "Выберите соседние слои одной группы": ["Select adjacent layers in one group", "Elige capas contiguas del mismo grupo", "Choisissez des calques voisins du même groupe", "Benachbarte Ebenen einer Gruppe wählen", "Selecione camadas vizinhas no mesmo grupo", "选择同组的相邻图层"],
  "Группа": ["Group", "Grupo", "Groupe", "Gruppe", "Grupo", "组"],
  "Стиль скопирован": ["Style copied", "Estilo copiado", "Style copié", "Stil kopiert", "Estilo copiado", "样式已复制"],
  "Стиль слоя": ["Layer style", "Estilo de capa", "Style de calque", "Ebenenstil", "Estilo da camada", "图层样式"],
  "Внешняя обводка, px": ["Outer stroke, px", "Borde externo, px", "Contour externe, px", "Außenkontur, px", "Contorno externo, px", "外描边，px"],
  "Цвет обводки": ["Stroke color", "Color de borde", "Couleur du trait", "Konturfarbe", "Cor do contorno", "描边颜色"],
  "Тиснение, px": ["Bevel, px", "Bisel, px", "Biseau, px", "Relief, px", "Chanfro, px", "斜面，px"],
  "Глубина": ["Depth", "Profundidad", "Profondeur", "Tiefe", "Profundidade", "深度"],
  "Мягкая тень": ["Soft shadow", "Sombra suave", "Ombre douce", "Weicher Schatten", "Sombra suave", "柔和阴影"],
  "Свечение": ["Glow", "Resplandor", "Lueur", "Schein", "Brilho", "发光"],
  "Убрать тень": ["Remove shadow", "Sin sombra", "Sans ombre", "Ohne Schatten", "Sem sombra", "移除阴影"],
  "Копировать стиль": ["Copy style", "Copiar estilo", "Copier le style", "Stil kopieren", "Copiar estilo", "复制样式"],
  "Вставить стиль": ["Paste style", "Pegar estilo", "Coller le style", "Stil einfügen", "Colar estilo", "粘贴样式"],
  "Сбросить стиль": ["Reset style", "Restablecer", "Réinitialiser", "Zurücksetzen", "Redefinir", "重置样式"],
  "Удаление фона по цвету": ["Color key", "Clave de color", "Incrustation couleur", "Farbfreistellung", "Recorte por cor", "色键抠图"],
  "Цвет фона": ["Background color", "Color de fondo", "Couleur du fond", "Hintergrundfarbe", "Cor de fundo", "背景颜色"],
  "Из пипетки": ["Use sample", "Usar muestra", "Échantillon", "Aufnehmen", "Usar amostra", "使用样本"],
  "Вернуть фон": ["Restore background", "Restaurar fondo", "Rétablir le fond", "Zurücksetzen", "Restaurar fundo", "恢复背景"],
  "Допуск": ["Tolerance", "Tolerancia", "Tolérance", "Toleranz", "Tolerância", "容差"],
  "Мягкость края": ["Edge softness", "Suavidad", "Adoucissement", "Kantenweichheit", "Suavidade", "边缘柔和度"],
  "Очистка цвета края, %": ["Despill, %", "Descontaminar, %", "Décontamination, %", "Farbsäume entfernen, %", "Descontaminar, %", "去除溢色，%"],
  "Выберите пипеткой цвет фона на исходном слое и нажмите «Убрать фон».": ["Sample the original background with the eyedropper, then choose Remove background.", "Toma una muestra con el cuentagotas y pulsa Quitar fondo.", "Prélevez le fond à la pipette puis cliquez sur Détourer.", "Hintergrund mit der Pipette wählen und Freistellen anklicken.", "Amostre o fundo com o conta-gotas e clique em Remover fundo.", "用吸管选取原始背景颜色，然后点击移除背景。"],
  "Маска": ["Mask", "Máscara", "Masque", "Maske", "Máscara", "蒙版"],
  "Копия": ["Copy", "Copiar", "Copier", "Kopie", "Copiar", "复制"],
  "Снять": ["Deselect", "Deseleccionar", "Désélectionner", "Abwählen", "Desmarcar", "取消选择"],
  "Параметры": ["Settings", "Opciones", "Réglages", "Optionen", "Opções", "设置"],
  "Непрозрачность, %": ["Opacity, %", "Opacidad, %", "Opacité, %", "Deckkraft, %", "Opacidade, %", "不透明度，%"],
  "Источник": ["Source", "Origen", "Source", "Quelle", "Origem", "源点"],
  ". Alt + щелчок меняет точку.": [". Alt-click to change the source.", ". Alt + clic cambia el origen.", ". Alt + clic change la source.", ". Alt + Klick ändert die Quelle.", ". Alt + clique muda a origem.", "。按住 Alt 单击更换源点。"],
  "Alt + щелчок задаёт источник. Затем проведите по участку ретуши.": ["Alt-click to set the source, then paint over the target.", "Alt + clic elige el origen. Pinta sobre el destino.", "Alt + clic pour choisir la source. Peignez la zone cible.", "Alt + Klick wählt die Quelle. Dann über das Ziel malen.", "Alt + clique define a origem. Pinte sobre o destino.", "按住 Alt 单击设置源点，然后涂抹目标区域。"],
  "Маска слоя «": ["Layer mask «", "Máscara de capa «", "Masque «", "Ebenenmaske «", "Máscara «", "图层蒙版 «"],
  "Выберите слой и снова включите ластик.": ["Select a layer, then activate the eraser again.", "Elige una capa y vuelve a activar el borrador.", "Choisissez un calque puis la gomme.", "Ebene wählen und Radierer erneut aktivieren.", "Escolha a camada e reative a borracha.", "请先选择图层，再启用橡皮擦。"],
  "Цвет образца": ["Sample color", "Muestra", "Échantillon", "Farbprobe", "Amostra", "样本颜色"],
  "Убрать фон": ["Remove background", "Quitar fondo", "Détourer", "Freistellen", "Remover fundo", "移除背景"],
  "Цвет слоя": ["Layer color", "Color de capa", "Couleur du calque", "Ebenenfarbe", "Cor da camada", "图层颜色"],
  "Выделение": ["Selection", "Selección", "Sélection", "Auswahl", "Seleção", "选区"],
  "Новое": ["New", "Nueva", "Nouvelle", "Neu", "Nova", "新建"],
  "Объединить": ["Merge", "Unir", "Fusionner", "Vereinen", "Mesclar", "合并"],
  "Вычесть": ["Subtract", "Restar", "Soustraire", "Abziehen", "Subtrair", "减去"],
  "Пересечение": ["Intersect", "Intersecar", "Intersection", "Schnittmenge", "Interseção", "交集"],
  "Область": ["Area", "Área", "Zone", "Bereich", "Área", "区域"],
  "Смежные пиксели": ["Contiguous pixels", "Píxeles contiguos", "Pixels contigus", "Benachbarte Pixel", "Pixels contíguos", "连续像素"],
  "Всё изображение": ["Whole image", "Toda la imagen", "Image entière", "Ganzes Bild", "Imagem inteira", "整张图片"],
  "Растушёвка маски, px": ["Mask feather, px", "Calado, px", "Contour progressif, px", "Maskenweichheit, px", "Difusão, px", "蒙版羽化，px"],
  "Весь холст": ["Full canvas", "Todo", "Tout", "Alles", "Tela inteira", "整个画布"],
  "Кадрировать": ["Crop", "Recortar", "Recadrer", "Zuschneiden", "Cortar", "裁剪"],
  "Щелчок заливает выделение или область похожего цвета.": ["Click to fill the selection or a similar color.", "Haz clic para rellenar la selección o un color similar.", "Cliquez pour remplir la zone ou une couleur proche.", "Klicken füllt die Auswahl oder ähnliche Farben.", "Clique para preencher a seleção ou uma cor semelhante.", "单击填充选区或相似颜色区域。"],
  "Shift добавляет область, Alt вычитает. Ctrl + J копирует видимые пиксели на новый слой.": ["Shift adds, Alt subtracts. Ctrl+J copies visible pixels to a new layer.", "Shift añade, Alt resta. Ctrl+J copia los píxeles visibles.", "Shift ajoute, Alt retire. Ctrl+J copie les pixels visibles.", "Shift ergänzt, Alt entfernt. Ctrl+J kopiert sichtbare Pixel.", "Shift adiciona, Alt subtrai. Ctrl+J copia pixels visíveis.", "Shift 添加，Alt 减去。Ctrl+J 将可见像素复制到新图层。"],
  "Протяните рамку на холсте. За границей кадра сохраняются исходные слои.": ["Drag to crop. Pixels outside the frame remain in the project.", "Arrastra para recortar. Se conserva el exterior.", "Glissez pour recadrer. Les pixels extérieurs restent dans le projet.", "Rahmen ziehen. Pixel außerhalb bleiben erhalten.", "Arraste para cortar. Pixels externos ficam no projeto.", "拖动画框裁剪，框外像素仍保留在项目中。"],
  "Перемещайте холст при увеличении. Колесо с Ctrl меняет масштаб.": ["Drag to pan. Ctrl + wheel zooms.", "Arrastra para mover. Ctrl + rueda para zoom.", "Glissez pour déplacer. Ctrl + molette pour zoomer.", "Ziehen verschiebt. Ctrl + Mausrad zoomt.", "Arraste para mover. Ctrl + roda para ampliar.", "拖动平移。按住 Ctrl 滚动缩放。"],
  "Быстрые действия": ["Quick actions", "Acciones rápidas", "Actions rapides", "Schnellaktionen", "Ações rápidas", "快捷操作"],
  "Серия": ["Batch", "Lote", "Série", "Serie", "Lote", "批处理"],
  "Гистограмма": ["Histogram", "Histograma", "Histogramme", "Histogramm", "Histograma", "直方图"],
  "Клавиши": ["Shortcuts", "Atajos", "Raccourcis", "Kürzel", "Atalhos", "快捷键"],
  "Поиск команд": ["Find commands", "Buscar comandos", "Commandes", "Befehle", "Comandos", "搜索命令"],
  "Убрать выделение": ["Deselect", "Deseleccionar", "Désélectionner", "Abwählen", "Desmarcar", "取消选择"],
  "Копия участка": ["Copy selection", "Copiar selección", "Copier la sélection", "Auswahl kopieren", "Copiar seleção", "复制选区"],
  "Сравнение": ["Compare", "Comparar", "Comparer", "Vergleichen", "Comparar", "对比"],
  "Отпереть": ["Unlock", "Desbloquear", "Déverrouiller", "Entsperren", "Desbloquear", "解锁"],
  "Закрепить": ["Lock", "Bloquear", "Verrouiller", "Sperren", "Bloquear", "锁定"],
  "Отвязать": ["Release", "Soltar", "Libérer", "Lösen", "Soltar", "释放"],
  "Обтравка": ["Clip", "Recorte", "Écrêter", "Schnitt", "Recorte", "剪贴"],
  "Без маски": ["Clear mask", "Sin máscara", "Sans masque", "Maske lösen", "Sem máscara", "清除蒙版"],
  "Свести ↓": ["Merge down", "Fusionar ↓", "Fusionner ↓", "Vereinen ↓", "Mesclar ↓", "向下合并"],
  "Коррекция цвета": ["Color correction", "Corrección de color", "Correction des couleurs", "Farbkorrektur", "Correção de cor", "颜色校正"],
  "Фильтр": ["Filter", "Filtro", "Filtre", "Filter", "Filtro", "滤镜"],
  "Оригинал": ["Original", "Original", "Original", "Original", "Original", "原图"],
  "Чёрно-белый": ["Black & white", "Blanco y negro", "Noir et blanc", "Schwarzweiß", "Preto e branco", "黑白"],
  "Сепия": ["Sepia", "Sepia", "Sépia", "Sepia", "Sépia", "棕褐色"],
  "Негатив": ["Negative", "Negativo", "Négatif", "Negativ", "Negativo", "负片"],
  "Соляризация": ["Solarize", "Solarizar", "Solarisation", "Solarisation", "Solarizar", "曝光过度"],
  "Порог": ["Threshold", "Umbral", "Seuil", "Schwellenwert", "Limiar", "阈值"],
  "Постеризация": ["Posterize", "Posterizar", "Postérisation", "Tontrennung", "Posterizar", "色调分离"],
  "Дуотон": ["Duotone", "Duotono", "Bichromie", "Duplex", "Duotônico", "双色调"],
  "Градации": ["Levels", "Niveles", "Niveaux", "Stufen", "Níveis", "色阶"],
  "Температура": ["Temperature", "Temperatura", "Température", "Temperatur", "Temperatura", "色温"],
  "Оттенок": ["Tint", "Matiz", "Teinte", "Tönung", "Matiz fino", "色调"],
  "Цветовой тон": ["Hue", "Tono", "Tonalité", "Farbton", "Matiz", "色相"],
  "Тени": ["Shadows", "Sombras", "Ombres", "Tiefen", "Sombras", "阴影"],
  "Света": ["Highlights", "Luces", "Hautes lumières", "Lichter", "Realces", "高光"],
  "Виньетка": ["Vignette", "Viñeta", "Vignettage", "Vignette", "Vinheta", "暗角"],
  "Кривые и уровни": ["Curves & levels", "Curvas y niveles", "Courbes et niveaux", "Kurven und Tonwerte", "Curvas e níveis", "曲线和色阶"],
  "Чёрная точка": ["Black point", "Punto negro", "Point noir", "Schwarzpunkt", "Ponto preto", "黑场"],
  "Белая точка": ["White point", "Punto blanco", "Point blanc", "Weißpunkt", "Ponto branco", "白场"],
  "Гамма × 100": ["Gamma × 100", "Gamma × 100", "Gamma × 100", "Gamma × 100", "Gama × 100", "伽马 × 100"],
  "Резкость и текстура": ["Sharpness & texture", "Nitidez y textura", "Netteté et texture", "Schärfe und Textur", "Nitidez e textura", "锐度和纹理"],
  "Контурная резкость": ["Unsharp mask", "Máscara de enfoque", "Accentuation", "Unscharf maskieren", "Máscara de nitidez", "锐化蒙版"],
  "Сглаживание": ["Smoothing", "Suavizado", "Lissage", "Glättung", "Suavização", "平滑"],
  "Радиус детали": ["Detail radius", "Radio de detalle", "Rayon du détail", "Detailradius", "Raio do detalhe", "细节半径"],
  "Мозаика": ["Mosaic", "Mosaico", "Mosaïque", "Mosaik", "Mosaico", "马赛克"],
  "Расположение": ["Align", "Alinear", "Aligner", "Ausrichten", "Alinhar", "对齐"],
  "По центру X": ["Center X", "Centrar X", "Centrer X", "Mitte X", "Centralizar X", "水平居中"],
  "По центру Y": ["Center Y", "Centrar Y", "Centrer Y", "Mitte Y", "Centralizar Y", "垂直居中"],
  "Поворот 90°": ["Rotate 90°", "Girar 90°", "Rotation 90°", "Drehen 90°", "Girar 90°", "旋转 90°"],
  "Сброс угла": ["Reset angle", "Sin rotación", "Angle initial", "Winkel lösen", "Sem rotação", "重置角度"],
  "Канал": ["Channel", "Canal", "Canal", "Kanal", "Canal", "通道"],
  "Красный": ["Red", "Rojo", "Rouge", "Rot", "Vermelho", "红"],
  "Зелёный": ["Green", "Verde", "Vert", "Grün", "Verde", "绿"],
  "Синий": ["Blue", "Azul", "Bleu", "Blau", "Azul", "蓝"],
  "Сброс кривой": ["Reset curve", "Restaurar curva", "Réinitialiser", "Zurücksetzen", "Redefinir curva", "重置曲线"],
  "До 16 Мп и 8192 px по стороне": ["Up to 16 MP and 8192 px per side", "Hasta 16 MP y 8192 px por lado", "16 Mpx et 8192 px par côté maximum", "Maximal 16 MP und 8192 px pro Seite", "Até 16 MP e 8192 px por lado", "不超过 1600 万像素，每边最多 8192 px"],
  "Сведено": ["Flattened", "Acoplado", "Aplati", "Reduziert", "Achatado", "已拼合"],
  "Нужны два соседних слоя без блокировки": ["Select two adjacent unlocked layers", "Selecciona dos capas contiguas sin bloqueo", "Sélectionnez deux calques voisins déverrouillés", "Zwei benachbarte entsperrte Ebenen wählen", "Selecione duas camadas vizinhas desbloqueadas", "请选择两个相邻、未锁定的图层"],
  "Можно свести два видимых обычных слоя без обтравки": ["Merge two visible normal layers without clipping.", "Combina dos capas normales visibles sin recorte.", "Fusionnez deux calques normaux visibles sans écrêtage.", "Zwei sichtbare normale Ebenen ohne Schnittmaske vereinen.", "Mescle duas camadas normais visíveis sem recorte.", "仅可合并两个未剪贴的可见普通图层。"],
  "Имя снимка": ["Snapshot name", "Nombre de captura", "Nom de l’instantané", "Name der Aufnahme", "Nome da captura", "快照名称"],
  "Снимок создан до закрытия проекта": ["Snapshot saved for this session", "Captura guardada en esta sesión", "Enregistré pour cette session", "Für diese Sitzung gesichert", "Captura salva nesta sessão", "快照已在本次会话保存"],
  "Снимки хранятся до закрытия проекта. Выберите строку, чтобы вернуться к версии.": ["Snapshots last until you close the project. Select a row to restore it.", "Las capturas duran hasta cerrar el proyecto. Elige una fila para restaurar.", "Les instantanés durent jusqu’à la fermeture du projet. Cliquez pour restaurer.", "Aufnahmen bleiben bis zum Schließen. Zeile zur Wiederherstellung wählen.", "As capturas duram até fechar o projeto. Selecione uma linha para restaurar.", "关闭项目前可使用快照，单击一行即可恢复。"],
  "Предыдущие состояния": ["Previous states", "Estados anteriores", "États précédents", "Frühere Zustände", "Estados anteriores", "历史状态"],
  "сл.": ["layers", "capas", "calques", "Ebenen", "camadas", "图层"],
  "Добавьте текстовый слой": ["Add a text layer", "Añade una capa de texto", "Ajoutez un calque texte", "Textebene hinzufügen", "Adicione uma camada de texto", "请添加文字图层"],
  "До 24 вариантов за один запуск. В архиве будут PNG и исходники.": ["Up to 24 designs per batch. ZIP includes PNGs and sources.", "Hasta 24 diseños por lote. El ZIP incluye PNG y fuentes.", "24 visuels par lot maximum. ZIP avec PNG et sources.", "Bis zu 24 Designs pro Serie. ZIP enthält PNGs und Quellen.", "Até 24 designs por lote. ZIP com PNG e fontes.", "每批最多 24 个设计。ZIP 内含 PNG 和源文件。"],
  "Создать проект": ["New project", "Nuevo proyecto", "Nouveau projet", "Neues Projekt", "Novo projeto", "新建项目"],
  "Открыть файл": ["Open file", "Abrir archivo", "Ouvrir un fichier", "Datei öffnen", "Abrir arquivo", "打开文件"],
  "Сравнение с оригиналом": ["Compare with original", "Comparar con original", "Comparer à l’original", "Mit Original vergleichen", "Comparar com original", "与原图对比"],
  "Снимки и история": ["Snapshots & history", "Capturas e historial", "Instantanés et historique", "Aufnahmen und Verlauf", "Capturas e histórico", "快照和历史"],
  "Объединить всё": ["Flatten all", "Acoplar todo", "Tout aplatir", "Alles reduzieren", "Achatar tudo", "拼合所有图层"],
  "Исходный код": ["Source code", "Código fuente", "Code source", "Quellcode", "Código-fonte", "源代码"],
  "Слой /": ["Layer /", "Capa /", "Calque /", "Ebene /", "Camada /", "图层 /"],
  "Нужно от 1 до 24 макетов": ["Use 1–24 designs", "Usa 1–24 diseños", "Utilisez 1 à 24 visuels", "1–24 Designs verwenden", "Use 1–24 designs", "使用 1 至 24 个设计"],
  "Заголовки должны точно совпадать с уникальными именами текстовых слоёв": ["Headers must match unique text layer names", "Los encabezados deben coincidir con nombres únicos de capas de texto", "Les titres doivent correspondre aux noms uniques des calques texte", "Spaltentitel müssen eindeutigen Textebenennamen entsprechen", "Os cabeçalhos devem coincidir com nomes únicos de camadas de texto", "标题必须与唯一的文字图层名称一致"],
  "Проверьте строку {i + 1}": ["Check row {i + 1}", "Revisa la fila {i + 1}", "Vérifiez la ligne {i + 1}", "Zeile {i + 1} prüfen", "Confira a linha {i + 1}", "检查第 {i + 1} 行"],
  "Серия больше 200 МБ": ["Batch exceeds 200 MB", "Lote superior a 200 MB", "Lot supérieur à 200 Mo", "Serie über 200 MB", "Lote maior que 200 MB", "批次超过 200 MB"],
  "Тушь": ["Ink", "Tinta", "Encre", "Tusche", "Tinta", "墨水"],
  "Аэрограф": ["Airbrush", "Aerógrafo", "Aérographe", "Airbrush", "Aerógrafo", "喷枪"],
  "Каллиграфия": ["Calligraphy", "Caligrafía", "Calligraphie", "Kalligrafie", "Caligrafia", "书法"],
  "Брызги": ["Splatter", "Salpicado", "Éclaboussures", "Spritzer", "Respingos", "飞溅"],
  "Мел": ["Chalk", "Tiza", "Craie", "Kreide", "Giz", "粉笔"],
};
let locale = "ru";
const keyOf = (text) => text.trim().replace(/\s+/g, " ");
function tr(text) {
  const value = messages[keyOf(text)]?.[languages.indexOf(locale)];
  return value ? text.replace(text.trim(), value) : text;
}
function localError(text) {
  const match = /^Проверьте строку (\d+)$/.exec(text);
  return match
    ? tr("Проверьте строку {i + 1}").replace("{i + 1}", match[1])
    : tr(text);
}
document.addEventListener("DOMContentLoaded", () => {
  // Remember labels once. Never translate document contents, layer names or filenames.
  const bindings = [];
  const labels = tools.map((tool) => tool[1]);
  const effects = { ...filterNames };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const original = node.nodeValue;
    if (Object.hasOwn(messages, keyOf(original)))
      bindings.push(() => (node.nodeValue = tr(original)));
  }
  for (const attr of ["title", "aria-label", "placeholder", "alt"]) {
    for (const el of document.querySelectorAll("[" + attr + "]")) {
      const original = el.getAttribute(attr);
      if (Object.hasOwn(messages, keyOf(original)))
        bindings.push(() => el.setAttribute(attr, tr(original)));
    }
  }
  const picker = $("language");
  const languageLabel = {
    en: "Language",
    ru: "Язык",
    de: "Sprache",
    fr: "Langue",
    es: "Idioma",
    pt: "Idioma",
    zh: "语言",
  };
  function apply(lang) {
    locale = document.documentElement.lang = picker.value = lang;
    picker.title = languageLabel[lang];
    picker.setAttribute("aria-label", picker.title);
    bindings.forEach((update) => update());
    tools.forEach(([id, , key], i) => {
      const label = (tools[i][1] = tr(labels[i]));
      $(id).title = label + (key ? "  (" + key + ")" : "");
      $(id).setAttribute("aria-label", label);
    });
    for (const [k, v] of Object.entries(effects)) filterNames[k] = tr(v);
    draftStatus($("drafts").dataset.state || "ready");
    if (doc) {
      controls();
      fit();
    }
  }
  const url = new URL(location.href);
  const preference = document.cookie.match(/(?:^|; *)ainoLang=([a-z]+)/)?.[1];
  const candidates = [
    url.searchParams.get("lang"),
    preference,
    navigator.language,
    "en",
  ];
  apply(
    candidates
      .map((x) => x?.toLowerCase().split("-")[0])
      .find((s) => s === "ru" || languages.includes(s)),
  );
  picker.onchange = () => {
    apply(picker.value);
    document.cookie =
      "ainoLang=" + locale + "; Path=/; Max-Age=31536000; SameSite=Strict";
    url.searchParams.set("lang", locale);
    window.history.replaceState(null, "", url);
  };
});

// Preserve editable text in Studio and bake browser-shaped glyphs into portable
// layerpacks when the embedded outline fonts do not cover the script.
function needsSystemFont(text) {
  if (/[ĔĕĬĭĲĳĸĿŀŉŎŏſŦŧ]/u.test(text)) return true;
  return /[^\x20-\x7e\u00a0-\u017f\u0400-\u045f№–—…•₽€→]/u.test(text);
}
function systemType(layer, files) {
  const { w, h, color, options: o } = layer;
  if (w * h > 16777216 || w < 1 || h < 1) throw Error("Invalid text bounds");
  const buffer = canvas(w, h);
  const ctx = buffer.getContext("2d");
  const size = Number(o.size || 32);
  const lines = o.text.split("\\n");
  const step = (size * Number(o.leading || 145)) / 100;
  const scale = Number(o.stretch || 100) / 100;
  const slant = Number(o.slant || 0) / 100;
  const space = h - size - step * (lines.length - 1);
  const top =
    (o.valign === "top" ? 0 : o.valign === "bottom" ? space : space / 2) +
    Number(o.baseline || 0);
  ctx.font =
    (o.weight === "regular" ? "400 " : "700 ") +
    size +
    "px " +
    (o.font === "serif" ? "serif" : "sans-serif");
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.letterSpacing = (o.spacing || 0) + "px";
  ctx.wordSpacing = (o.wordspace || 0) + "px";
  lines.forEach((line, i) => {
    const y = top + i * step + size / 2;
    const width = ctx.measureText(line).width;
    const gap = w - width * scale;
    const x = o.align === "right" ? gap : o.align === "center" ? gap / 2 : 0;
    ctx.setTransform(scale, 0, -slant, 1, x, y);
    ctx.fillText(line, 0, 0);
    if (["underline", "strike"].includes(o.decoration))
      ctx.fillRect(
        0,
        o.decoration === "strike" ? 0 : size * 0.48,
        width,
        Math.max(1, size / 18),
      );
  });
  const file = "aino-type-" + crypto.randomUUID() + ".png";
  files[file] = buffer.toDataURL("image/png").split(",")[1];
  return { ...layer, kind: "image", options: { ...o, file } };
}
