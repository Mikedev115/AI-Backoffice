<script lang="ts">
  import { onMount } from 'svelte';
  import SectionHeading from '$lib/components/SectionHeading.svelte';
  import { notify } from '$lib/components/notice.svelte';
  import type { KnowledgeDocument } from '$lib/contracts/knowledge';
  import { services } from '$lib/services';
  import ChatPanel from './ChatPanel.svelte';
  import DocumentViewer from './DocumentViewer.svelte';
  import FileSidebar from './FileSidebar.svelte';
  import { downloadDocument } from './download';

  let docs = $state<KnowledgeDocument[]>([]);
  let docsLoading = $state(true);
  let docsError = $state('');
  let viewerDoc = $state<KnowledgeDocument | null>(null);
  let viewerHeading = $state('');

  onMount(() => {
    void loadDocuments();
  });

  async function loadDocuments(): Promise<void> {
    try {
      const result = await services.knowledge.listDocuments();
      if (result.ok) {
        docs = result.value;
      } else {
        docsError = result.error.message;
      }
    } catch {
      docsError = 'ไม่สามารถโหลดรายการไฟล์จากคลังความรู้ตัวอย่างได้';
    } finally {
      docsLoading = false;
    }
  }

  function findDoc(docId: string): KnowledgeDocument | undefined {
    return docs.find((doc) => doc.id === docId);
  }

  async function handleOpen(docId: string, heading: string): Promise<void> {
    const local = findDoc(docId);
    if (local) {
      viewerHeading = heading;
      viewerDoc = local;
      return;
    }

    try {
      const result = await services.knowledge.getDocument(docId);
      if (result.ok) {
        viewerHeading = heading;
        viewerDoc = result.value;
      } else {
        notify(result.error.message, 'error');
      }
    } catch {
      notify('ไม่สามารถเปิดเอกสารตัวอย่างได้', 'error');
    }
  }

  async function handleDownload(docId: string): Promise<void> {
    const local = findDoc(docId);
    if (local) {
      downloadDocument(local);
      return;
    }

    try {
      const result = await services.knowledge.getDocument(docId);
      if (result.ok) {
        downloadDocument(result.value);
      } else {
        notify(result.error.message, 'error');
      }
    } catch {
      notify('ไม่สามารถดาวน์โหลดเอกสารตัวอย่างได้', 'error');
    }
  }

  function handleUpload(): void {
    const error = services.backend.require('knowledge.upload');
    notify(error.message);
  }

  function closeViewer(): void {
    viewerDoc = null;
    viewerHeading = '';
  }
</script>

<section aria-labelledby="knowledge-page-title" class="space-y-6">
  <SectionHeading
    id="knowledge-page-title"
    level={1}
    title="คลังความรู้"
    description="ถามคำถามเกี่ยวกับนโยบาย ระเบียบปฏิบัติ และข้อมูลสินค้าของบริษัท คำตอบทุกข้อจะอ้างอิงจากไฟล์ตัวอย่างในคลัง หรือพิมพ์ “ขอไฟล์…” เพื่อค้นหาเอกสาร"
  />

  <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-6">
    <FileSidebar
      {docs}
      loading={docsLoading}
      error={docsError}
      onopen={(doc) => void handleOpen(doc.id, '')}
      onupload={handleUpload}
    />
    <ChatPanel onopen={handleOpen} ondownload={handleDownload} />
  </div>

  <DocumentViewer doc={viewerDoc} highlightHeading={viewerHeading} onclose={closeViewer} />
</section>
