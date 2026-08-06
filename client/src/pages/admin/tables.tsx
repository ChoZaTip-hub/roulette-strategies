import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { Plus, Save, Trash2, Table2, Loader2 } from "lucide-react";
import { ROULETTE_NUMBERS, getNumberColor } from "@shared/schema";

type AdminRuleTable = {
  id: number;
  name: string;
  sortOrder: number;
  rules: { id: number; lastNumber: number; recommendedNumbers: number[] }[];
};

type LangText = {
  title: string;
  subtitle: string;
  add: string;
  select: string;
  tableName: string;
  tableDefault: string;
  save: string;
  saved: string;
  deleted: string;
  delete: string;
  noTables: string;
  rulesHelp: string;
  rulePlaceholder: string;
  error: string;
};

const TEXT: Record<string, LangText> = {
  en: {
    title: "Tables",
    subtitle: "Create and maintain reusable rule tables for strategies.",
    add: "Add table",
    select: "Select table",
    tableName: "Table name",
    tableDefault: "Table",
    save: "Save table",
    saved: "Table saved",
    deleted: "Table deleted",
    delete: "Delete table",
    noTables: "No tables yet. Create the first table.",
    rulesHelp: "Rules for each number (0–36)",
    rulePlaceholder: "e.g. 1, 5, 12, 23, 34",
    error: "Error",
  },
  ru: {
    title: "Таблицы",
    subtitle: "Создавайте и поддерживайте таблицы правил для стратегий.",
    add: "Добавить таблицу",
    select: "Выберите таблицу",
    tableName: "Название таблицы",
    tableDefault: "Таблица",
    save: "Сохранить таблицу",
    saved: "Таблица сохранена",
    deleted: "Таблица удалена",
    delete: "Удалить таблицу",
    noTables: "Таблиц пока нет. Создайте первую таблицу.",
    rulesHelp: "Правила для каждого числа (0–36)",
    rulePlaceholder: "например: 1, 5, 12, 23, 34",
    error: "Ошибка",
  },
  es: {
    title: "Tablas", subtitle: "Crea y administra tablas de reglas para estrategias.", add: "Añadir tabla", select: "Seleccionar tabla", tableName: "Nombre de tabla", tableDefault: "Tabla", save: "Guardar tabla", saved: "Tabla guardada", deleted: "Tabla eliminada", delete: "Eliminar tabla", noTables: "Aún no hay tablas. Crea la primera.", rulesHelp: "Reglas por número (0–36)", rulePlaceholder: "ej. 1, 5, 12, 23, 34", error: "Error",
  },
  fr: {
    title: "Tables", subtitle: "Créez et gérez des tables de règles pour les stratégies.", add: "Ajouter une table", select: "Choisir une table", tableName: "Nom de la table", tableDefault: "Table", save: "Enregistrer la table", saved: "Table enregistrée", deleted: "Table supprimée", delete: "Supprimer la table", noTables: "Aucune table. Créez la première.", rulesHelp: "Règles par numéro (0–36)", rulePlaceholder: "ex. 1, 5, 12, 23, 34", error: "Erreur",
  },
  de: {
    title: "Tabellen", subtitle: "Erstelle und verwalte Regel-Tabellen für Strategien.", add: "Tabelle hinzufügen", select: "Tabelle wählen", tableName: "Tabellenname", tableDefault: "Tabelle", save: "Tabelle speichern", saved: "Tabelle gespeichert", deleted: "Tabelle gelöscht", delete: "Tabelle löschen", noTables: "Noch keine Tabellen. Erstelle die erste.", rulesHelp: "Regeln pro Zahl (0–36)", rulePlaceholder: "z. B. 1, 5, 12, 23, 34", error: "Fehler",
  },
  pt: {
    title: "Tabelas", subtitle: "Crie e gerencie tabelas de regras para estratégias.", add: "Adicionar tabela", select: "Selecionar tabela", tableName: "Nome da tabela", tableDefault: "Tabela", save: "Salvar tabela", saved: "Tabela salva", deleted: "Tabela removida", delete: "Remover tabela", noTables: "Ainda não há tabelas. Crie a primeira.", rulesHelp: "Regras por número (0–36)", rulePlaceholder: "ex.: 1, 5, 12, 23, 34", error: "Erro",
  },
  zh: {
    title: "表格", subtitle: "为策略创建和维护规则表。", add: "添加表格", select: "选择表格", tableName: "表格名称", tableDefault: "表格", save: "保存表格", saved: "表格已保存", deleted: "表格已删除", delete: "删除表格", noTables: "暂无表格，请先创建。", rulesHelp: "每个号码（0–36）的规则", rulePlaceholder: "例如：1, 5, 12, 23, 34", error: "错误",
  },
  id: {
    title: "Tabel", subtitle: "Buat dan kelola tabel aturan untuk strategi.", add: "Tambah tabel", select: "Pilih tabel", tableName: "Nama tabel", tableDefault: "Tabel", save: "Simpan tabel", saved: "Tabel disimpan", deleted: "Tabel dihapus", delete: "Hapus tabel", noTables: "Belum ada tabel. Buat tabel pertama.", rulesHelp: "Aturan untuk setiap nomor (0–36)", rulePlaceholder: "mis. 1, 5, 12, 23, 34", error: "Kesalahan",
  },
  tr: {
    title: "Tablolar",
    subtitle: "Stratejiler için yeniden kullanılabilir kural tabloları oluşturun ve yönetin.",
    add: "Tablo ekle",
    select: "Tablo seç",
    tableName: "Tablo adı",
    tableDefault: "Tablo",
    save: "Tabloyu kaydet",
    saved: "Tablo kaydedildi",
    deleted: "Tablo silindi",
    delete: "Tabloyu sil",
    noTables: "Henüz tablo yok. İlk tabloyu oluşturun.",
    rulesHelp: "Her numara için kurallar (0–36)",
    rulePlaceholder: "örn. 1, 5, 12, 23, 34",
    error: "Hata",
  },
  th: {
    title: "ตาราง",
    subtitle: "สร้างและจัดการตารางกฎที่ใช้ซ้ำได้สำหรับกลยุทธ์",
    add: "เพิ่มตาราง",
    select: "เลือกตาราง",
    tableName: "ชื่อตาราง",
    tableDefault: "ตาราง",
    save: "บันทึกตาราง",
    saved: "บันทึกตารางแล้ว",
    deleted: "ลบตารางแล้ว",
    delete: "ลบตาราง",
    noTables: "ยังไม่มีตาราง สร้างตารางแรกของคุณ",
    rulesHelp: "กฎสำหรับแต่ละหมายเลข (0–36)",
    rulePlaceholder: "เช่น 1, 5, 12, 23, 34",
    error: "ข้อผิดพลาด",
  },
  vi: {
    title: "Bảng",
    subtitle: "Tạo và quản lý bảng quy tắc tái sử dụng cho chiến lược.",
    add: "Thêm bảng",
    select: "Chọn bảng",
    tableName: "Tên bảng",
    tableDefault: "Bảng",
    save: "Lưu bảng",
    saved: "Đã lưu bảng",
    deleted: "Đã xóa bảng",
    delete: "Xóa bảng",
    noTables: "Chưa có bảng nào. Hãy tạo bảng đầu tiên.",
    rulesHelp: "Quy tắc cho từng số (0–36)",
    rulePlaceholder: "vd. 1, 5, 12, 23, 34",
    error: "Lỗi",
  },
  km: {
    title: "តារាង",
    subtitle: "បង្កើត និងថែរក្សាតារាងច្បាប់សម្រាប់យុទ្ធសាស្ត្រ។",
    add: "បន្ថែមតារាង",
    select: "ជ្រើសតារាង",
    tableName: "ឈ្មោះតារាង",
    tableDefault: "តារាង",
    save: "រក្សាទុកតារាង",
    saved: "បានរក្សាទុកតារាង",
    deleted: "បានលុបតារាង",
    delete: "លុបតារាង",
    noTables: "មិនទាន់មានតារាងទេ។ បង្កើតតារាងដំបូង។",
    rulesHelp: "ច្បាប់សម្រាប់លេខនីមួយៗ (0–36)",
    rulePlaceholder: "ឧ. 1, 5, 12, 23, 34",
    error: "កំហុស",
  },
  ms: {
    title: "Jadual", subtitle: "Cipta dan urus jadual peraturan untuk strategi.", add: "Tambah jadual", select: "Pilih jadual", tableName: "Nama jadual", tableDefault: "Jadual", save: "Simpan jadual", saved: "Jadual disimpan", deleted: "Jadual dipadam", delete: "Padam jadual", noTables: "Belum ada jadual. Cipta yang pertama.", rulesHelp: "Peraturan setiap nombor (0–36)", rulePlaceholder: "cth. 1, 5, 12, 23, 34", error: "Ralat",
  },
  tl: {
    title: "Mga Table", subtitle: "Gumawa at pamahalaan ang mga table ng panuntunan para sa estratehiya.", add: "Magdagdag ng table", select: "Pumili ng table", tableName: "Pangalan ng table", tableDefault: "Table", save: "I-save ang table", saved: "Na-save ang table", deleted: "Nabura ang table", delete: "Burahin ang table", noTables: "Wala pang table. Gumawa ng una.", rulesHelp: "Mga panuntunan bawat numero (0–36)", rulePlaceholder: "hal. 1, 5, 12, 23, 34", error: "Error",
  },
  ar: {
    title: "الجداول", subtitle: "إنشاء جداول القواعد وصيانتها للاستراتيجيات.", add: "إضافة جدول", select: "اختر جدولًا", tableName: "اسم الجدول", tableDefault: "جدول", save: "حفظ الجدول", saved: "تم حفظ الجدول", deleted: "تم حذف الجدول", delete: "حذف الجدول", noTables: "لا توجد جداول بعد. أنشئ الأول.", rulesHelp: "قواعد لكل رقم (0–36)", rulePlaceholder: "مثل 1, 5, 12, 23, 34", error: "خطأ",
  },
};

function emptyRulesRecord() {
  const r: Record<number, string> = {};
  ROULETTE_NUMBERS.forEach((n) => { r[n] = ""; });
  return r;
}

function fromRules(rules: AdminRuleTable["rules"]): Record<number, string> {
  const map = emptyRulesRecord();
  for (const rule of rules) map[rule.lastNumber] = rule.recommendedNumbers.join(", ");
  return map;
}

export default function AdminTablesPage() {
  const { language } = useI18n();
  const { toast } = useToast();
  const text = TEXT[language] ?? TEXT.en;

  const { data, isLoading } = useQuery<AdminRuleTable[]>({
    queryKey: ["/api/admin/tables"],
  });

  const tables = data ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = useMemo(
    () => (selectedId ? tables.find((t) => t.id === selectedId) : tables[0]),
    [tables, selectedId]
  );
  const [name, setName] = useState("");
  const [rules, setRules] = useState<Record<number, string>>(emptyRulesRecord());

  const selectedRulesSignature = useMemo(() => {
    const row = selectedId != null ? tables.find((t) => t.id === selectedId) : tables[0];
    return row ? JSON.stringify(row.rules.map((r) => [r.lastNumber, r.recommendedNumbers])) : "";
  }, [tables, selectedId]);

  useEffect(() => {
    const row = selectedId != null ? tables.find((t) => t.id === selectedId) : tables[0];
    if (!row) return;
    setSelectedId(row.id);
    setName(row.name);
    setRules(fromRules(row.rules));
  }, [selectedId, selectedRulesSignature]);

  const createMutation = useMutation({
    mutationFn: async () => {
      const nextIndex = (tables?.length ?? 0) + 1;
      const payload = {
        name: `${text.tableDefault} ${nextIndex}`,
        sortOrder: tables.length,
        rules: ROULETTE_NUMBERS.map((n) => ({ lastNumber: n, recommendedNumbers: [] as number[] })),
      };
      const res = await apiRequest("POST", "/api/admin/tables", payload);
      return res.json();
    },
    onSuccess: (created: AdminRuleTable) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      setSelectedId(created.id);
    },
    onError: (error: Error) => toast({ title: text.error, description: error.message, variant: "destructive" }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedId) {
        throw new Error("No table selected");
      }
      const payload = {
        name: name.trim(),
        sortOrder: selected?.sortOrder ?? 0,
        rules: ROULETTE_NUMBERS.map((n) => ({
          lastNumber: n,
          recommendedNumbers: rules[n]
            ? rules[n].split(",").map((x) => parseInt(x.trim(), 10)).filter((x) => !Number.isNaN(x) && x >= 0 && x <= 36)
            : [],
        })),
      };
      const res = await apiRequest("PUT", `/api/admin/tables/${selectedId}`, payload);
      return res.json() as Promise<AdminRuleTable>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      toast({ title: text.saved });
    },
    onError: (error: Error) => toast({ title: text.error, description: error.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedId) return;
      await apiRequest("DELETE", `/api/admin/tables/${selectedId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      setSelectedId(null);
      toast({ title: text.deleted });
    },
    onError: (error: Error) => toast({ title: text.error, description: error.message, variant: "destructive" }),
  });

  /** Same tone as home «Numbers covered» / strategy card labels */
  const pageLabel = "text-base sm:text-sm font-description text-muted-foreground tracking-wide";

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 font-description">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <Table2 className="h-6 w-6 text-primary shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-wide text-foreground">{text.title}</h1>
            <p className={pageLabel}>{text.subtitle}</p>
          </div>
        </div>
        <Button onClick={() => createMutation.mutate()} data-testid="button-create-admin-table" className="font-classic shrink-0">
          <Plus className="h-4 w-4 mr-2" /> {text.add}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : tables.length === 0 ? (
        <Card>
          <CardContent className={`py-10 text-center ${pageLabel}`}>{text.noTables}</CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              <Select value={selected ? String(selected.id) : undefined} onValueChange={(v) => setSelectedId(parseInt(v, 10))}>
                <SelectTrigger
                  className="min-w-0 w-full max-w-full sm:max-w-none sm:w-[min(100%,28rem)] font-description font-normal normal-case tracking-wide text-sm data-placeholder:font-description"
                  data-testid="select-admin-table"
                >
                  <SelectValue placeholder={text.select} />
                </SelectTrigger>
                <SelectContent className="font-description">
                  {tables.map((t) => (
                    <SelectItem
                      key={t.id}
                      value={String(t.id)}
                      className="font-description font-normal normal-case tracking-normal text-sm"
                    >
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="font-classic shrink-0"
                onClick={() => deleteMutation.mutate()}
                disabled={!selected || deleteMutation.isPending}
              >
                <Trash2 className="h-4 w-4 mr-2" /> {text.delete}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-sm">
              <Label className={pageLabel}>{text.tableName}</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-admin-table-name"
                className="font-description"
              />
            </div>
            <div>
              <Label className={`mb-2 block ${pageLabel}`}>{text.rulesHelp}</Label>
              <div className="space-y-2">
                {ROULETTE_NUMBERS.map((num) => {
                  const color = getNumberColor(num);
                  return (
                    <div key={num} className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        color === "red" ? "bg-red-600" : color === "black" ? "bg-gray-800 dark:bg-gray-700" : "bg-green-600"
                      }`}>
                        {num}
                      </div>
                      <Input
                        value={rules[num]}
                        onChange={(e) => setRules((prev) => ({ ...prev, [num]: e.target.value }))}
                        placeholder={text.rulePlaceholder}
                        className="font-description"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={() => saveMutation.mutate()}
              disabled={!selected || !name.trim() || saveMutation.isPending}
              className="w-full normal-case font-description font-semibold tracking-normal"
              data-testid="button-save-admin-table"
            >
              {saveMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              {text.save}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

