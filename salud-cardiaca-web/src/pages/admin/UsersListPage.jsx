import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { Input, ChipsSelect } from '../../components/Field';
import Loading from '../../components/Loading';

export default function UsersListPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [q, setQ] = useState('');
  const [rol, setRol] = useState('');

  const load = async (p = 1, params = {}) => {
    setLoading(true);
    try {
      const data = await adminUsersApi.list({
        page: p,
        rol: params.rol ?? rol,
        q: params.q ?? q,
      });
      setItems(data?.data || []);
      setPage(data?.current_page || 1);
      setLastPage(data?.last_page || 1);
      setTotal(data?.total || 0);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, []); // eslint-disable-line

  const onSearch = (e) => {
    e?.preventDefault?.();
    load(1);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Usuarios</h1>
          <div className="subtitle">{total} usuario{total === 1 ? '' : 's'} en el sistema</div>
        </div>
        <Link to="/admin/usuarios/nuevo" className="btn">＋ Nuevo usuario</Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      <form className="card" onSubmit={onSearch}>
        <div className="toolbar">
          <Input
            label="Buscar"
            value={q}
            onChange={setQ}
            placeholder="nombre, apellido, cédula o correo"
          />
          <div style={{ flex: 1 }}>
            <ChipsSelect
              label="Rol"
              value={rol}
              onChange={(v) => { setRol(v); load(1, { rol: v }); }}
              options={[
                { value: '', label: 'Todos' },
                { value: 'paciente', label: 'Pacientes' },
                { value: 'administrador', label: 'Administradores' },
              ]}
            />
          </div>
          <div className="actions">
            <button className="btn" type="submit">Buscar</button>
          </div>
        </div>
      </form>

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <div className="card empty">Sin resultados.</div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Cédula</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Ciudad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr
                    key={u.id}
                    className="clickable"
                    onClick={() => navigate(`/admin/usuarios/${u.id}`)}
                  >
                    <td><strong>{u.nombres} {u.apellidos}</strong></td>
                    <td>{u.cedula}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.rol === 'administrador' ? '' : 'blue'}`}>
                        {u.rol}
                      </span>
                    </td>
                    <td>{u.ciudad}{u.departamento ? `, ${u.departamento}` : ''}</td>
                    <td>
                      <span className={`badge ${u.activo ? 'green' : 'gray'}`}>
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
              <button className="btn ghost sm" disabled={page === 1} onClick={() => load(page - 1)}>← Anterior</button>
              <span style={{ alignSelf: 'center', color: 'var(--muted)' }}>
                Página {page} de {lastPage}
              </span>
              <button className="btn ghost sm" disabled={page === lastPage} onClick={() => load(page + 1)}>Siguiente →</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
