import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Trash2, Sparkles, Filter, Folder, Plus, Pencil, Check, X } from 'lucide-react';

export const personalVerseKey = verse => JSON.stringify([
  verse.book, Number(verse.chapter), Number(verse.verse), verse.translation
]);

// null means the entire bank; an unknown or deleted group must never fall back to all verses.
export const getPersonalQuizVerses = (userData, groupId = null) => {
  const verses = userData?.personalMemoryVerses || [];
  if (groupId === null) return verses;
  const groups = userData?.personalVerseGroups || [];
  if (groupId === 'ungrouped') {
    const groupedKeys = new Set(groups.flatMap(group => group.verseKeys || []));
    return verses.filter(verse => !groupedKeys.has(personalVerseKey(verse)));
  }
  const group = groups.find(item => item.id === groupId);
  if (!group) return [];
  const keys = new Set(group.verseKeys || []);
  return verses.filter(verse => keys.has(personalVerseKey(verse)));
};

const PersonalVerseBank = ({ onBack, userData, onUpdateUserData, onStartPersonalQuiz }) => {
  const [filterBook, setFilterBook] = useState('');
  const [sortBy, setSortBy] = useState('dateAdded');
  const [activeGroupId, setActiveGroupId] = useState('all');
  const [nameEditor, setNameEditor] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [nameError, setNameError] = useState('');
  const [draftKeys, setDraftKeys] = useState(null);
  const [status, setStatus] = useState('');

  const personalVerses = userData?.personalMemoryVerses || [];
  const groups = userData?.personalVerseGroups || [];
  const liveKeys = new Set(personalVerses.map(personalVerseKey));
  const activeGroup = groups.find(group => group.id === activeGroupId);
  const groupedKeys = new Set(groups.flatMap(group => group.verseKeys || []));
  const scopedVerses = personalVerses.filter(verse =>
    activeGroup ? (activeGroup.verseKeys || []).includes(personalVerseKey(verse))
      : activeGroupId === 'ungrouped' ? !groupedKeys.has(personalVerseKey(verse)) : true
  );
  const uniqueBooks = [...new Set(scopedVerses.map(v => v.book))].sort();
  const filteredVerses = scopedVerses.filter(verse => !filterBook || verse.book === filterBook)
    .sort((a, b) => sortBy === 'dateAdded'
      ? new Date(b.dateAdded) - new Date(a.dateAdded)
      : a.book.localeCompare(b.book) || a.chapter - b.chapter || a.verse - b.verse);

  const save = (nextGroups, nextVerses = personalVerses) => onUpdateUserData({
    ...userData, personalVerseGroups: nextGroups, personalMemoryVerses: nextVerses
  });
  const selectGroup = id => {
    setActiveGroupId(id); setFilterBook(''); setDraftKeys(null); setNameEditor(null); setStatus('');
  };
  const openNameEditor = group => {
    setNameEditor(group ? group.id : 'new'); setGroupName(group?.name || '');
    setNameError(''); setDraftKeys(null);
  };
  const submitName = event => {
    event.preventDefault();
    const name = groupName.trim().replace(/\s+/g, ' ');
    if (!name) { setNameError('Enter a group name.'); return; }
    if (groups.some(group => group.id !== nameEditor && group.name.toLowerCase() === name.toLowerCase())) {
      setNameError('A group with this name already exists.'); return;
    }
    if (nameEditor === 'new') {
      const id = globalThis.crypto?.randomUUID?.() || ('group-' + Date.now() + '-' + Math.random().toString(36).slice(2));
      save([...groups, { id, name, verseKeys: [] }]);
      selectGroup(id);
      setDraftKeys([]);
      setStatus('Group created. Select verses below to add them.');
    } else {
      save(groups.map(group => group.id === nameEditor ? { ...group, name } : group));
      setStatus('Group renamed.');
    }
    setNameEditor(null); setNameError('');
  };
  const deleteGroup = () => {
    if (!activeGroup || !window.confirm('Delete "' + activeGroup.name + '"? Your saved verses will stay in the Personal Bank.')) return;
    save(groups.filter(group => group.id !== activeGroup.id));
    selectGroup('all'); setStatus('Group deleted. Your verses are still saved.');
  };
  const toggleDraft = key => setDraftKeys(previous => previous.includes(key)
    ? previous.filter(item => item !== key) : [...previous, key]);
  const saveMembership = () => {
    if (!activeGroup || !draftKeys) return;
    const verseKeys = [...new Set(draftKeys)].filter(key => liveKeys.has(key));
    save(groups.map(group => group.id === activeGroup.id ? { ...group, verseKeys } : group));
    setDraftKeys(null); setFilterBook(''); setStatus('Group updated.');
  };
  const addToGroup = (verse, id) => {
    if (!id) return;
    const key = personalVerseKey(verse);
    save(groups.map(group => group.id === id
      ? { ...group, verseKeys: [...new Set([...(group.verseKeys || []), key])] } : group));
    setStatus('Added to ' + groups.find(group => group.id === id)?.name + '.');
  };
  const removeFromGroup = verse => {
    if (!activeGroup) return;
    const key = personalVerseKey(verse);
    save(groups.map(group => group.id === activeGroup.id
      ? { ...group, verseKeys: (group.verseKeys || []).filter(item => item !== key) } : group));
    setStatus('Removed from group. Verse remains in your bank.');
  };
  const removeVerse = verse => {
    if (!window.confirm('Remove ' + verse.reference + ' from your Personal Verse Bank and all groups?')) return;
    const key = personalVerseKey(verse);
    save(groups.map(group => ({ ...group, verseKeys: (group.verseKeys || []).filter(item => item !== key) })),
      personalVerses.filter(item => personalVerseKey(item) !== key));
    setStatus('Verse removed from bank.');
  };
  const groupCount = group => (group.verseKeys || []).filter(key => liveKeys.has(key)).length;
  const field = 'min-h-[44px] bg-slate-700 text-white border border-slate-600 rounded-lg px-3 py-2 text-sm focus:border-cyan-400 focus:outline-none';
  const button = 'min-h-[44px] px-3 py-2 rounded-lg font-semibold text-sm transition-colors';
  const groupChip = id => button + (activeGroupId === id
    ? ' bg-cyan-600 text-white' : ' bg-slate-800 border border-slate-600 text-slate-200 hover:border-cyan-400');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-900/20 to-slate-900 text-white p-3 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <header className="flex items-center gap-3">
          <button type="button" aria-label="Back" onClick={onBack} className="p-3 rounded-lg hover:bg-slate-700"><ArrowLeft size={24} /></button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-bold flex items-center gap-2"><BookOpen className="text-cyan-400 shrink-0" size={26} /> Personal Verse Bank</h1>
            <p className="text-slate-400 text-sm mt-1">{personalVerses.length} saved verses · {groups.length} custom groups</p>
          </div>
        </header>

        <section className="p-3 sm:p-4 bg-slate-800/60 rounded-xl border border-slate-600 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold flex items-center gap-2"><Folder size={20} className="text-cyan-400" /> My Groups</h2>
            <button type="button" onClick={() => openNameEditor(null)} className={button + ' bg-cyan-700 hover:bg-cyan-600 flex items-center gap-1'}><Plus size={17} /> New Group</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={activeGroupId === 'all'} onClick={() => selectGroup('all')} className={groupChip('all')}>All Verses ({personalVerses.length})</button>
            <button type="button" aria-pressed={activeGroupId === 'ungrouped'} onClick={() => selectGroup('ungrouped')} className={groupChip('ungrouped')}>Ungrouped ({personalVerses.filter(v => !groupedKeys.has(personalVerseKey(v))).length})</button>
            {groups.map(group => (
              <button type="button" key={group.id} aria-pressed={activeGroupId === group.id} onClick={() => selectGroup(group.id)} className={groupChip(group.id) + ' max-w-full break-words text-left'}>
                {group.name} ({groupCount(group)})
              </button>
            ))}
          </div>
          {nameEditor && (
            <form onSubmit={submitName} className="p-3 rounded-lg bg-slate-900 space-y-2">
              <label htmlFor="personal-group-name" className="block text-sm font-semibold">{nameEditor === 'new' ? 'Name your group' : 'Rename group'}</label>
              <input id="personal-group-name" autoFocus maxLength={60} value={groupName} onChange={e => { setGroupName(e.target.value); setNameError(''); }} placeholder="e.g. Divinity of Christ" className={field + ' w-full'} />
              {nameError && <p role="alert" className="text-amber-300 text-sm">{nameError}</p>}
              <div className="flex gap-2">
                <button type="submit" className={button + ' bg-cyan-700'}>{nameEditor === 'new' ? 'Create Group' : 'Save Name'}</button>
                <button type="button" onClick={() => setNameEditor(null)} className={button + ' bg-slate-700'}>Cancel</button>
              </div>
            </form>
          )}
          {activeGroup && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-700">
              <button type="button" onClick={() => { setNameEditor(null); setDraftKeys((activeGroup.verseKeys || []).filter(key => liveKeys.has(key))); }} className={button + ' bg-cyan-700 flex items-center gap-1'}><Plus size={16} /> Manage Verses</button>
              <button type="button" onClick={() => openNameEditor(activeGroup)} className={button + ' bg-slate-700 flex items-center gap-1'}><Pencil size={16} /> Rename</button>
              <button type="button" onClick={deleteGroup} className={button + ' text-red-300 bg-slate-700 flex items-center gap-1'}><Trash2 size={16} /> Delete Group</button>
            </div>
          )}
          {status && <p role="status" className="text-sm text-cyan-200 break-words">{status}</p>}
        </section>

        {activeGroup && draftKeys !== null && (
          <section className="p-3 sm:p-4 bg-slate-800 rounded-xl border border-cyan-700 space-y-3">
            <h2 className="font-bold break-words">Select verses for {activeGroup.name}</h2>
            <p className="text-sm text-slate-400">Choose any saved verses. A verse can belong to several groups.</p>
            {personalVerses.length === 0 ? <p className="text-sm text-slate-300">Save verses from Bible Reader first.</p> : (
              <div className="max-h-80 overflow-y-auto space-y-1">
                {personalVerses.map((verse, index) => {
                  const key = personalVerseKey(verse);
                  return <label key={key + index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-700 cursor-pointer">
                    <input type="checkbox" checked={draftKeys.includes(key)} onChange={() => toggleDraft(key)} className="mt-1 w-5 h-5 accent-cyan-500 shrink-0" />
                    <span className="min-w-0"><span className="block font-semibold text-cyan-300">{verse.reference} ({verse.translation})</span><span className="block text-sm text-slate-300 line-clamp-2">{verse.text}</span></span>
                  </label>;
                })}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setDraftKeys([...liveKeys])} className={button + ' bg-slate-700'}>Select All</button>
              <button type="button" onClick={() => setDraftKeys([])} className={button + ' bg-slate-700'}>Clear</button>
              <button type="button" onClick={saveMembership} className={button + ' bg-cyan-700 flex items-center gap-1'}><Check size={17} /> Save ({draftKeys.length})</button>
              <button type="button" onClick={() => setDraftKeys(null)} className={button + ' bg-slate-700 flex items-center gap-1'}><X size={16} /> Cancel</button>
            </div>
          </section>
        )}

        {personalVerses.length > 0 && (
          <section className="p-4 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/50 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0"><h3 className="font-bold flex items-center gap-2"><Sparkles className="text-cyan-400 shrink-0" size={20} /> {activeGroup ? 'Quiz This Group' : activeGroupId === 'ungrouped' ? 'Quiz Ungrouped Verses' : 'Quiz Your Personal Verses'}</h3><p className="text-slate-300 text-sm mt-1 break-words">{activeGroup ? activeGroup.name + ' · ' : ''}{scopedVerses.length} verses available. Book filters do not change the quiz pool.</p></div>
            <button type="button" disabled={!scopedVerses.length} onClick={() => onStartPersonalQuiz(activeGroupId === 'all' ? null : activeGroupId)} className={button + ' bg-cyan-700 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed'}>{activeGroupId === 'all' ? 'Start Personal Quiz' : 'Start Group Quiz'}</button>
          </section>
        )}

        {scopedVerses.length > 0 && (
          <section className="p-3 bg-slate-800/50 rounded-lg border border-slate-600 flex flex-wrap items-center gap-2">
            <Filter size={18} className="text-slate-400" />
            <select aria-label="Filter by Bible book" value={filterBook} onChange={e => setFilterBook(e.target.value)} className={field + ' max-w-full'}>
              <option value="">All Books ({scopedVerses.length})</option>
              {uniqueBooks.map(book => <option key={book} value={book}>{book}</option>)}
            </select>
            <select aria-label="Sort verses" value={sortBy} onChange={e => setSortBy(e.target.value)} className={field + ' max-w-full'}>
              <option value="dateAdded">Newest First</option><option value="book">Book & Reference</option>
            </select>
            <span className="text-xs text-slate-400">Showing {filteredVerses.length} of {scopedVerses.length}</span>
          </section>
        )}
        <h2 className="font-bold text-slate-200 break-words">{activeGroup?.name || (activeGroupId === 'ungrouped' ? 'Ungrouped verses' : 'All saved verses')}</h2>
        {filteredVerses.length ? (
          <div className="space-y-3">
            {filteredVerses.map((verse, index) => {
              const key = personalVerseKey(verse);
              const memberships = groups.filter(group => (group.verseKeys || []).includes(key));
              const available = groups.filter(group => !memberships.includes(group));
              return (
                <article key={key + index} className="p-3 sm:p-4 bg-slate-800/50 border border-slate-600 rounded-lg space-y-3">
                  <div className="flex items-center flex-wrap gap-2">
                    <BookOpen size={18} className="text-cyan-400 shrink-0" />
                    <span className="font-bold text-cyan-400">{verse.reference}</span><span className="text-slate-400 text-xs">({verse.translation})</span>
                    {verse.dateAdded && <span className="text-slate-400 text-xs ml-auto">Added {new Date(verse.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                  </div>
                  <p className="text-slate-200 leading-relaxed">{verse.text}</p>
                  {memberships.length > 0 && <div className="flex flex-wrap gap-1">{memberships.map(group => <span key={group.id} className="text-xs px-2 py-1 rounded-full bg-cyan-900/60 text-cyan-200 break-all">{group.name}</span>)}</div>}
                  <div className="flex flex-wrap items-center gap-2">
                    {available.length > 0 && <select aria-label={'Add ' + verse.reference + ' to group'} value="" onChange={e => addToGroup(verse, e.target.value)} className={field + ' max-w-full min-w-0 flex-1'}>
                      <option value="">Add to group…</option>{available.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
                    </select>}
                    {activeGroup && <button type="button" onClick={() => removeFromGroup(verse)} className={button + ' bg-slate-700'}>Remove from group</button>}
                    { !activeGroup && <button type="button" onClick={() => removeVerse(verse)} aria-label={'Delete ' + verse.reference + ' from bank'} title="Delete from bank" className={button + ' bg-red-900/60 text-red-200'}><Trash2 size={17} /></button>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 text-slate-400">
            <BookOpen size={44} className="mx-auto mb-3 text-slate-600" />
            <p className="font-semibold">{filterBook ? 'No verses match this filter' : activeGroup ? 'This group is empty' : activeGroupId === 'ungrouped' && personalVerses.length ? 'All verses are grouped' : 'No personal memory verses yet'}</p>
            {filterBook ? <button type="button" onClick={() => setFilterBook('')} className={button + ' mt-3 bg-slate-700'}>Clear Filter</button>
              : activeGroup ? <p className="text-sm mt-2">Use Manage Verses to add saved scriptures.</p>
              : !personalVerses.length ? <p className="text-sm mt-2">Long-press a verse in Bible Reader to save it to your bank.</p> : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalVerseBank;
