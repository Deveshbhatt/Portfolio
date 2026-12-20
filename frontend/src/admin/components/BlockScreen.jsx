import { useAdmin } from '../AdminContext.jsx';
import { blocks } from '../config.js';
import { EditForm } from './EditForm.jsx';

export function BlockScreen({ name }) {
  const { data, call, setContent, notify } = useAdmin();
  const block = blocks[name];

  return (
    <>
      <h1>{block.label}</h1>
      {block.intro && <p className="admin-intro">{block.intro}</p>}
      <EditForm
        fields={block.fields}
        initial={data.content[name]}
        saveLabel="Save changes"
        save={async (value) => {
          setContent(name, await call(`/admin/site/${name}`, { method: 'PUT', body: value }));
          notify('Changes saved');
        }}
      />
    </>
  );
}
