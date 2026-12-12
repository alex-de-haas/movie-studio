import { useState } from 'react';
import { getScriptTagCatalogResource, setScriptTagCatalogResource, resetScriptTagCatalogResource } from '../../domain/scriptTags';

export function TagJsonEditor({ onChange }: { onChange: () => void }) {
  const [value, setValue] = useState(() => JSON.stringify(getScriptTagCatalogResource(), null, 2));
  const [error, setError] = useState('');
  const apply = () => {
    try {
      const parsed: unknown = JSON.parse(value);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length === 0) throw new Error('Use a non-empty catalog object.');
      setScriptTagCatalogResource(parsed);
      setValue(JSON.stringify(getScriptTagCatalogResource(), null, 2)); onChange(); setError('');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Invalid JSON.'); }
  };
  return <section className="space-y-3"><h2>Advanced tag catalog</h2><p>Changes apply to this campaign and are saved to application data. Scene templates are edited on the tag cards.</p><textarea className="catalog-json" aria-label="Tag catalog JSON" spellCheck={false} value={value} onChange={event => setValue(event.target.value)} /><p role="alert">{error}</p><div className="campaign-actions"><button onClick={apply}>Apply JSON</button><button onClick={() => { resetScriptTagCatalogResource(); setValue(JSON.stringify(getScriptTagCatalogResource(), null, 2)); onChange(); }}>Reset tag defaults</button></div></section>;
}
