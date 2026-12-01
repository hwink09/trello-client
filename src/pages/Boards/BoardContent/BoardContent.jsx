import { useState } from 'react'
import Box from '@mui/material/Box'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  defaultDropAnimationSideEffects,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { MouseSensor, TouchSensor } from '~/customLibs/DndKitSensors'
import { generatePlaceholderCard } from '~/utils/formatters'
import ListColumns from './ListColumns/ListColumns'
import Column from './ListColumns/Column/Column'
import Card from './ListColumns/Column/ListCards/Card/Card'

const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: 0.5 } } }),
}

const findColumnByCardId = (columns, cardId) =>
  columns.find((column) => column.cards.some((card) => card._id === cardId))

const findDropColumn = (columns, targetId) =>
  findColumnByCardId(columns, targetId) ?? columns.find(({ _id }) => _id === targetId)

function getCardDrop(active, over) {
  const translated = active.rect.current.translated
  return {
    cardId: active.id,
    targetId: over.id,
    belowTarget: translated && translated.top > over.rect.top + over.rect.height,
  }
}

function withCards(column, cards) {
  const nextCards = cards.length ? cards : [generatePlaceholderCard(column)]
  return { ...column, cards: nextCards, cardOrderIds: nextCards.map((card) => card._id) }
}

function moveCard(columns, source, target, { cardId, targetId, belowTarget }) {
  if (cardId === targetId) return columns

  const card = source.cards.find(({ _id }) => _id === cardId)
  const cards = target.cards.filter(
    ({ _id, FE_PlaceholderCard }) => _id !== cardId && !FE_PlaceholderCard,
  )
  const overIndex = cards.findIndex(({ _id }) => _id === targetId)
  const insertAt = overIndex < 0 ? cards.length : overIndex + (belowTarget ? 1 : 0)
  const nextTarget = withCards(
    target,
    cards.toSpliced(insertAt, 0, { ...card, columnId: target._id }),
  )

  return columns.map((column) => {
    if (column === target) return nextTarget
    if (column === source)
      return withCards(
        source,
        source.cards.filter(({ _id }) => _id !== cardId),
      )
    return column
  })
}

function BoardContent({
  boardId,
  columns,
  moveColumns,
  moveCardInTheSameColumn,
  moveCardToDifferentColumn,
}) {
  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 10 } })
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  const sensors = useSensors(mouseSensor, touchSensor)

  const [drag, setDrag] = useState(null)
  // Discard stale drag previews when the shared board columns change.
  const orderedColumns = drag?.sourceColumns === columns ? drag.preview : columns

  const handleDragStart = ({ active }) => {
    const item = active.data.current
    if (!item) return
    setDrag({ item, originColumnId: item.columnId, sourceColumns: columns, preview: columns })
  }

  const handleDragOver = ({ active, over }) => {
    if (!drag?.originColumnId || !over) return

    const drop = getCardDrop(active, over)
    setDrag((current) => {
      if (!current) return current
      const preview = current.sourceColumns === columns ? current.preview : columns
      const source = findColumnByCardId(preview, drop.cardId)
      const target = findDropColumn(preview, drop.targetId)
      if (!source || !target || source === target) return current

      return {
        ...current,
        sourceColumns: columns,
        preview: moveCard(preview, source, target, drop),
      }
    })
  }

  const handleDragEnd = ({ active, over }) => {
    setDrag(null)
    if (!drag || !over) return

    if (!drag.originColumnId) {
      const from = columns.findIndex(({ _id }) => _id === active.id)
      const to = columns.findIndex(({ _id }) => _id === over.id)
      if (from >= 0 && to >= 0 && from !== to) moveColumns(arrayMove(columns, from, to))
      return
    }

    const source = findColumnByCardId(orderedColumns, active.id)
    const target = findDropColumn(orderedColumns, over.id)
    const origin = columns.find(({ _id }) => _id === drag.originColumnId)
    if (!source || !target || !origin) return

    if (origin._id !== target._id) {
      // The preview can already contain the card in its destination. Persist from its original column.
      const nextColumns = moveCard(orderedColumns, source, target, getCardDrop(active, over))
      moveCardToDifferentColumn(active.id, origin._id, target._id, nextColumns)
      return
    }

    const from = origin.cards.findIndex(({ _id }) => _id === active.id)
    const to = origin.cards.findIndex(({ _id }) => _id === over.id)
    if (from >= 0 && to >= 0 && from !== to) {
      moveCardInTheSameColumn(arrayMove(origin.cards, from, to), origin._id)
    }
  }

  const collisionDetection = (args) => {
    if (!drag?.originColumnId) {
      return closestCorners({
        ...args,
        droppableContainers: args.droppableContainers.filter(({ data }) => !data.current?.columnId),
      })
    }

    const collisions = pointerWithin(args)
    const column = orderedColumns.find(({ _id }) => _id === collisions[0]?.id)
    if (!column) return collisions

    // Rank cards within the hovered column and fall back to the column when it has no measured cards.
    const cards = closestCorners({
      ...args,
      droppableContainers: args.droppableContainers.filter(({ id }) =>
        column.cardOrderIds.includes(id),
      ),
    })
    return cards.length ? cards : collisions
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      <Box
        sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#34495e' : '#1976d2'),
          width: '100%',
          height: (theme) => theme.trello.boardContentHeight,
          p: '10px 0',
        }}
      >
        <ListColumns boardId={boardId} columns={orderedColumns} />
        <DragOverlay dropAnimation={dropAnimation}>
          {drag &&
            (drag.originColumnId ? <Card card={drag.item} /> : <Column column={drag.item} />)}
        </DragOverlay>
      </Box>
    </DndContext>
  )
}

export default BoardContent

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// PointerSensor
// TouchSensor,
// MouseSensor,

// https://docs.dndkit.com/api-documentation/sensors

// const pointerSensor = useSensor(PointerSensor, {
//   activationConstraint: { distance: 10 },
// })
// Yêu cầu chuột di chuyển 10px thì mới thực hiện event, fix trường hợp click bị gọi event

// Nhấn giữ 250ms và dung sai của cảm ứng (dễ hiểu là di chuyển/ chênh lệch 5px) thì mới kích hoạt event

// Reset the local drag order when Redux supplies a new board snapshot.

// Cùng một thời điểm thì chỉ có một phần tử được kéo thả (column hoặc card)

// Điểm va chạm cuối cùng của phần tử đang kéo

// Lưu ý. Nên dùng c.cards thay vì c.cardOrderIds bởi vì ở bước handleDragOver mình sẽ làm dữ liệu cho cars hoàn chỉnh trước rồi mới tạo ra cardOrderIds mới

// Khởi tạo Function chung xử lí việc cập nhật lại state trong trường hợp di chuyển card giữa các column khác nhau

// Tìm vị trí (index) của overCard trong column đích (nơi card sắp được nhả )

// Logic tính toán cho 'carđInex mới' (trên hoặc dưới của overCard)

// Clone mảng OrderedColumnsState cũ ra một cái mới để xử lí data rồi return - cập nhật lại OrderedColumnsState mới

// Xóa card ở column active (cũ, cái lúc mà kéo card ra khỏi nó để sang column mới)

// Thêm Placeholder Card nếu column rỗng: Bị kéo hết card đi, không còn cái card nào

// Xóa placeholder card đi nếu nó đang tồn tại

// Cập nhật lại cardOrderIds cho chuẩn dữ liệu

// Kiểm tra xem card có tồn tại trong overColumn không, nếu có thì xóa nó trước

// Phải cập nhật lại chuẩn dữ liệu columnId trong card sau khi kéo card giữa 2 column khác nhau

// Tiếp theo là thêm card vào overColumn theo vị trí index mới

// {
//   ...activeDraggingCardData,
//   columnId: nextOverColumn._id,
// }

// Cập nhật lại cardOrderIds cho chuẩn dữ liệu

// Nếu func này được gọi từ handleDragEnd nghĩa là đã kéo thả xong, lúc này mới xử lí gọi API 1 lần ở đây

// Phải dùng tới activeDragItemData.columnId hoặc tốt nhất là oldColumnWhenDraggingCard._id (set vài state từ bước handleDragStart) chứ không phải activeData trong scope handleDragEnd này vì sau khi đi qua onDragOver và tới đây là state của các đã bị cập nhật một lần rồi.

// Trigger bắt đầu kéo (drag) một phần tử

// console.log('handleDragStart:', event)

// Nếu kéo thả card thì lưu lại column cũ để xử lí logic sau này

// Trigger trong quá trình kéo (drag) một phần tử
// console.log('handleDragOver:', event)
// Không làm gì cả nêu đang kéo (drag) một phần tử là column

// nếu không tồn tại over || active (Kéo linh tinh ra ngoài thì return luôn tránh lỗi)

// acticeDraggingCard là card đang được kéo

// overCard là cái card mà chúng ta được tương tác trên hoặc dưới so với card đang kéo ở trên

// Tìm 2 column theo cardId

// Nếu không tìm thấy column nào thì return luôn

// Xử lí logic ở đây chỉ khi kéo card qua 2 column khác nhau, còn nếu không thì không làm gì
// Đây đang là đoạn xử lí lúc kéo (handleDragOver), còn xử lí lúc kéo xong xuôi thì nó là vấn đề ở handleDragEnd

//Trigger khi kết thúc hành động kéo (drag) một phần tử => thả (drop)

// console.log('handleDragEnd:', event)

// Kiểm tra nếu không tồn tại over (Kéo linh tinh ra ngoài thì return luôn tránh lỗi)

// Xử lí kéo thả Cards

// acticeDraggingCard là card đang được kéo

// overCard là cái card mà chúng ta được tương tác trên hoặc dưới so với card đang kéo ở trên

// Tìm 2 column theo cardId

// Nếu không tìm thấy column nào thì return luôn

// Hành động kéo thả card qua 2 column khác nhau
// Phải dùng activDragItemData.columnId hoặc oldColumnWhenDraggingCard._id (set vào state từ bước handleDragStart)chứ không phải activData trong scope handleDragEnd này vì sau khi đi qua onDragOver tới đây là state của card đã bị thay đổi rồi.

//Hành động kéo thả card qua 2 column khác nhau

//Hành động kéo thả card trong cùng một column

// Lấy vị trí cũ từ oldColumnWhenDraggingCard

// Lấy vị trí mới từ overColumn

// Dùng arrayMove vì kéo card trong cùng một column có logic giống như kéo column trong boardContent

// Clone mảng OrderedColumnsState cũ ra một cái mới để xử lí data rồi return - cập nhật lại OrderedColumnsState mới

// Tìm column mà ta đang kéo thả

// Cập nhật lại 2 giá trị mới là card và cardOrderIds trong targetColumn

// Trả về giá trị state mới (chuẩn vị trí)

// Gọi lên props func moveCardInTheSameColumn nằm ở component cha cao nhất (board/_id.jsx)

// Xử lí kéo thả Columns trong boardContent

// Lấy vị trí cũ từ active

// Lấy vị trí mới từ over

// Dùng arrayMove của thằng dnd-kit để sắp xếp lại mảng Columns ban đầu
// Code của arrayMove ở đây: dnd-kit/packages/sortable/src/utilities/arrayMove.ts

// vẫn gọi update State ở đây để tránh delay hoặc Flickering giao diện lúc kéo thả cần phải chờ gọi API (small trick)

// Gọi props func moveColumns nằm ở component cha cao nhất (board/_id.jsx

// Reset lại các giá trị state sau khi kéo thả xong

// Animation kéo thả (drag) cho các phần tử - Test bằng cách kéo thả các column và nhìn phần tử giữ chỗ Overlay

// args: arguments = các đối số, tham số

// nếu pointerIntersection là mảng rỗng, return luôn không cần làm gì cả

// Thuật toán phát hiện va chạm sẽ trả về một mảng các va chạm ở đây (ko cần bước này nữa)
// const intersections =
//   pointerIntersection?.length > 0
//     ? pointerIntersection
//     : rectIntersection(args)

// Tìm over ID đầu tiên trong các va chạm (intersections)

// Update: nếu chỉ dùng closestCorners sẽ có bug flickering + sai lệch dữ liệu
//collisionDetection={closestCorners} //Thuật toán phát hiện va chạm

// tự custom collisionDetectionStrategy để tránh lỗi flickering
